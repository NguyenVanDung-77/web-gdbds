
package com.gdbds.backend.security;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.StringJoiner;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import io.jsonwebtoken.Claims;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuditLogInterceptor
        implements HandlerInterceptor {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    AuditLogInterceptor.class
            );

    private static final String AUDIT_ATTRIBUTE =
            "gdbds.audit.event";

    private static final Set<String> WRITE_METHODS =
            Set.of(
                    "POST",
                    "PUT",
                    "PATCH",
                    "DELETE"
            );

    private static final Set<String> ALLOWED_ROLES =
            Set.of(
                    "ADMIN",
                    "AGENT",
                    "USER"
            );

    private static final List<String> ID_FIELDS =
            List.of(
                    "id",
                    "userId",
                    "agentId",
                    "propertyId",
                    "projectId",
                    "imageId",
                    "inquiryId",
                    "consignmentId"
            );

    private final JdbcTemplate jdbcTemplate;

    public AuditLogInterceptor(
            JdbcTemplate jdbcTemplate
    ) {

        this.jdbcTemplate = jdbcTemplate;
    }

    private record AuditEvent(

            String requestId,

            long actorId,

            String actorRole,

            String method,

            String endpoint,

            String targetIds,

            long startedAt

    ) {}

    // =====================================================
    // BEFORE REQUEST
    // =====================================================

    @Override
    public boolean preHandle(

            HttpServletRequest request,

            HttpServletResponse response,

            Object handler

    ) {

        Object pattern =
                request.getAttribute(
                        HandlerMapping
                                .BEST_MATCHING_PATTERN_ATTRIBUTE
                );

        if (pattern == null) {

            return true;
        }

        String endpoint =
                pattern.toString();

        String method =
                request.getMethod();

        if (!shouldAudit(method, endpoint)) {

            return true;
        }

        // Chỉ sử dụng JWT Claims đã được xác thực
        // bởi JwtAuthenticationFilter.

        Object attribute =
                request.getAttribute(
                        JwtAuthenticationFilter
                                .CLAIMS_ATTRIBUTE
                );

        if (!(attribute instanceof Claims claims)) {

            return true;
        }

        Object userId =
                claims.get("userId");

        Object role =
                claims.get("role");

        if (

                !(userId instanceof Number number)

                || number.longValue() <= 0

                || !(role instanceof String actorRole)

                || !ALLOWED_ROLES.contains(actorRole)
        ) {

            return true;
        }

        AuditEvent event =
                new AuditEvent(

                        UUID.randomUUID().toString(),

                        number.longValue(),

                        actorRole,

                        method,

                        endpoint,

                        extractTargetIds(request),

                        System.nanoTime()
                );

        request.setAttribute(

                AUDIT_ATTRIBUTE,

                event
        );

        return true;
    }

    // =====================================================
    // AFTER REQUEST
    // =====================================================

    @Override
    public void afterCompletion(

            HttpServletRequest request,

            HttpServletResponse response,

            Object handler,

            Exception exception

    ) {

        Object attribute =
                request.getAttribute(
                        AUDIT_ATTRIBUTE
                );

        if (!(attribute instanceof AuditEvent event)) {

            return;
        }

        request.removeAttribute(
                AUDIT_ATTRIBUTE
        );

        int status =
                response.getStatus();

        if (exception != null && status < 400) {

            status = 500;
        }

        boolean success =

                status >= 200

                && status < 300

                && exception == null;

        long durationMs =
                TimeUnit.NANOSECONDS.toMillis(

                        System.nanoTime()
                                - event.startedAt()
                );

        try {

            jdbcTemplate.update(

                    """
                    INSERT INTO audit_logs (
                        request_id,
                        actor_id,
                        actor_role,
                        http_method,
                        endpoint,
                        target_ids,
                        http_status,
                        success,
                        duration_ms
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,

                    event.requestId(),

                    event.actorId(),

                    event.actorRole(),

                    event.method(),

                    event.endpoint(),

                    event.targetIds(),

                    status,

                    success,

                    durationMs
            );

        } catch (RuntimeException error) {

            // Không làm lộ lỗi database, JWT,
            // mật khẩu hoặc nội dung request.

            logger.warn(

                    "AUDIT_WRITE_FAILED requestId={} "
                    + "actorId={} role={} method={} "
                    + "endpoint={} targets={} status={}",

                    event.requestId(),

                    event.actorId(),

                    event.actorRole(),

                    event.method(),

                    event.endpoint(),

                    event.targetIds(),

                    status
            );
        }
    }

    // =====================================================
    // SELECT IMPORTANT OPERATIONS
    // =====================================================

    private boolean shouldAudit(

            String method,

            String endpoint

    ) {

        // Ghi nhận thao tác quản trị.

        if (

                WRITE_METHODS.contains(method)

                && (

                        endpoint.startsWith("/api/admin/")

                        || endpoint.startsWith("/api/agent/")
                )
        ) {

            return true;
        }

        // Ghi nhận truy cập dữ liệu nhạy cảm.

        if ("GET".equals(method)) {

            return

                    endpoint.startsWith("/api/admin/users")

                    || endpoint.startsWith("/api/admin/agents")

                    || endpoint.startsWith("/api/agent/inquiries")

                    || endpoint.startsWith("/api/agent/consignments");
        }

        // Ghi nhận thay đổi mật khẩu.

        if (

                "PUT".equals(method)

                && endpoint.equals(
                        "/api/users/change-password"
                )
        ) {

            return true;
        }

        // Ghi nhận đăng xuất.

        return

                "POST".equals(method)

                && endpoint.equals(
                        "/api/auth/logout"
                );
    }

    // =====================================================
    // EXTRACT SAFE OBJECT IDS
    // =====================================================

    private String extractTargetIds(
            HttpServletRequest request
    ) {

        Object attribute =
                request.getAttribute(

                        HandlerMapping
                                .URI_TEMPLATE_VARIABLES_ATTRIBUTE
                );

        if (!(attribute instanceof Map<?, ?> variables)) {

            return null;
        }

        StringJoiner result =
                new StringJoiner(",");

        for (String field : ID_FIELDS) {

            Object value =
                    variables.get(field);

            if (

                    value instanceof String text

                    && text.matches("[0-9]{1,19}")
            ) {

                result.add(

                        field + "=" + text
                );
            }
        }

        String ids =
                result.toString();

        if (ids.isEmpty()) {

            return null;
        }

        return ids.length() <= 255

                ? ids

                : ids.substring(0, 255);
    }
}
