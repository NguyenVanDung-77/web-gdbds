
package com.gdbds.backend.security;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.filter.OncePerRequestFilter;

public final class ApiRateLimitFilter
        extends OncePerRequestFilter {

    private final FixedWindowLimiter limiter =
            new FixedWindowLimiter(20_000);

    private record Policy(
            String name,
            int perIp,
            int global,
            int seconds
    ) {}

    private Policy policy(
            String method,
            String path
    ) {

        if (
                "OPTIONS".equals(method)
                || !path.startsWith("/api/")
        ) {
            return null;
        }

        if ("POST".equals(method)) {

            // Chống dò mật khẩu và spam đăng nhập Google
            if (
                    path.equals("/api/auth/login")
                    || path.equals("/api/auth/google")
            ) {
                return new Policy(
                        "login", 10, 120, 60
                );
            }

            // Chống tạo tài khoản hàng loạt
            if (path.equals("/api/auth/register")) {
                return new Policy(
                        "register", 5, 100, 600
                );
            }

            // Chống spam yêu cầu tư vấn
            if (path.equals("/api/inquiries")) {
                return new Policy(
                        "inquiry", 5, 100, 600
                );
            }

            // Chống spam yêu cầu ký gửi
            if (path.startsWith("/api/consignments")) {
                return new Policy(
                        "consignment", 10, 100, 600
                );
            }

            // Bảo vệ API dịch thuật
            if (path.equals("/api/i18n/translate")) {
                return new Policy(
                        "translate", 20, 200, 60
                );
            }
        }

        // Giới hạn API đọc dữ liệu
        if (
                "GET".equals(method)
                || "HEAD".equals(method)
        ) {
            return new Policy(
                    "read", 240, 5000, 60
            );
        }

        // Giới hạn API ghi dữ liệu
        return new Policy(
                "write", 60, 1000, 60
        );
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String path = request.getServletPath();

        if (path == null || path.isEmpty()) {

            path = request.getRequestURI()
                    .substring(
                            request.getContextPath().length()
                    );
        }

        while (
                path.endsWith("/")
                && path.length() > 1
        ) {
            path = path.substring(
                    0,
                    path.length() - 1
            );
        }

        Policy policy = policy(
                request.getMethod(),
                path
        );

        if (policy == null) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }

        // Không tin tưởng header IP do client tự gửi
        String clientIp = request.getRemoteAddr();

        long now = System.nanoTime();

        long window = TimeUnit.SECONDS.toNanos(
                policy.seconds()
        );

        boolean ipAllowed = limiter.allow(
                policy.name() + ":" + clientIp,
                policy.perIp(),
                window,
                now
        );

        boolean globalAllowed = ipAllowed
                && limiter.allow(
                        policy.name() + ":GLOBAL",
                        policy.global(),
                        window,
                        now
                );

        if (!ipAllowed || !globalAllowed) {

            response.setStatus(429);

            response.setHeader(
                    "Retry-After",
                    String.valueOf(policy.seconds())
            );

            response.setHeader(
                    "Cache-Control",
                    "no-store"
            );

            response.setContentType(
                    "application/json;charset=UTF-8"
            );

            response.getWriter().write(
                    """
                    {
                        "status": 429,
                        "message": "Bạn gửi quá nhiều yêu cầu. Vui lòng thử lại sau."
                    }
                    """
            );

            return;
        }

        filterChain.doFilter(
                request,
                response
        );
    }
}
