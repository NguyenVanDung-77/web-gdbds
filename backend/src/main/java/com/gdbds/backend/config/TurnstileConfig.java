
package com.gdbds.backend.config;

import java.net.URI;
import java.util.Map;
import java.util.concurrent.Semaphore;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;

import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import org.springframework.web.method.HandlerMethod;

import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.gdbds.backend.controller.AuthController;
import com.gdbds.backend.controller.InquiryController;
import com.gdbds.backend.controller.ConsignmentController;

import com.gdbds.backend.exception.BadRequestException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class TurnstileConfig
        implements WebMvcConfigurer {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    TurnstileConfig.class
            );

    private static final String VERIFY_URL =
            "https://challenges.cloudflare.com"
            + "/turnstile/v0/siteverify";

    private static final String TOKEN_HEADER =
            "X-Turnstile-Token";

    private final String secret;

    private final String expectedHostname;

    private final RestClient restClient;

    // Giới hạn số lần xác minh đồng thời
    // để bảo vệ tài nguyên Backend.

    private final Semaphore verificationLimit =
            new Semaphore(10);

    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public TurnstileConfig(

            @Value("${app.turnstile.secret:}")
            String secret,

            @Value("${app.frontend-base-url:http://localhost:5173}")
            String frontendBaseUrl

    ) {

        if (
                secret == null
                || secret.isBlank()
        ) {

            throw new IllegalStateException(
                    "TURNSTILE_SECRET chưa được cấu hình"
            );
        }

        this.secret = secret.trim();

        this.expectedHostname =
                URI.create(frontendBaseUrl)
                        .getHost();

        if (
                expectedHostname == null
                || expectedHostname.isBlank()
        ) {

            throw new IllegalStateException(
                    "FRONTEND_BASE_URL không hợp lệ"
            );
        }

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(3000);

        factory.setReadTimeout(5000);

        this.restClient =
                RestClient.builder()

                        .requestFactory(factory)

                        .build();
    }

    // =====================================================
    // REGISTER INTERCEPTOR
    // =====================================================

    @Override
    public void addInterceptors(
            InterceptorRegistry registry
    ) {

        registry.addInterceptor(
                new HandlerInterceptor() {

                    @Override
                    public boolean preHandle(

                            HttpServletRequest request,

                            HttpServletResponse response,

                            Object handler

                    ) throws Exception {

                        if (
                                !"POST".equals(
                                        request.getMethod()
                                )
                        ) {

                            return true;
                        }

                        if (
                                !(handler instanceof
                                        HandlerMethod method)
                        ) {

                            return true;
                        }

                        String action =
                                resolveAction(method);

                        if (action == null) {

                            return true;
                        }

                        String token =
                                request.getHeader(
                                        TOKEN_HEADER
                                );

                        if (
                                token == null

                                || token.isBlank()

                                || token.length() > 2048
                        ) {

                            throw new BadRequestException(
                                    "Vui lòng xác minh CAPTCHA"
                            );
                        }

                        // Không cho request xác minh
                        // làm cạn tài nguyên máy chủ.

                        if (
                                !verificationLimit
                                        .tryAcquire()
                        ) {

                            writeUnavailable(response);

                            return false;
                        }

                        try {

                            verify(token, action);

                            return true;

                        } catch (
                                RestClientException exception
                        ) {

                            logger.warn(
                                    "Turnstile verification unavailable"
                            );

                            writeUnavailable(response);

                            return false;

                        } finally {

                            verificationLimit.release();
                        }
                    }
                }
        );
    }

    // =====================================================
    // PROTECTED CONTROLLER METHODS
    // =====================================================

    private String resolveAction(
            HandlerMethod handler
    ) {

        Class<?> controller =
                handler.getBeanType();

        String methodName =
                handler.getMethod().getName();

        // Đăng ký tài khoản

        if (
                AuthController.class
                        .isAssignableFrom(controller)

                && "register".equals(methodName)
        ) {

            return "register";
        }

        // Gửi yêu cầu tư vấn

        if (
                InquiryController.class
                        .isAssignableFrom(controller)

                && "create".equals(methodName)
        ) {

            return "inquiry";
        }

        // Gửi hồ sơ ký gửi

        if (
                ConsignmentController.class
                        .isAssignableFrom(controller)

                && "create".equals(methodName)
        ) {

            return "consignment";
        }

        return null;
    }

    // =====================================================
    // VERIFY WITH CLOUDFLARE
    // =====================================================

    private void verify(

            String token,

            String expectedAction

    ) {

        MultiValueMap<String, String> body =
                new LinkedMultiValueMap<>();

        body.add(
                "secret",
                secret
        );

        body.add(
                "response",
                token
        );

        Map<?, ?> result =
                restClient.post()

                        .uri(VERIFY_URL)

                        .contentType(
                                MediaType
                                        .APPLICATION_FORM_URLENCODED
                        )

                        .body(body)

                        .retrieve()

                        .body(Map.class);

        // Kiểm tra Cloudflare xác minh thành công.

        if (
                result == null

                || !Boolean.TRUE.equals(
                        result.get("success")
                )
        ) {

            throw new BadRequestException(
                    "CAPTCHA không hợp lệ hoặc đã hết hạn. "
                    + "Vui lòng xác minh lại."
            );
        }

        // Kiểm tra CAPTCHA thuộc đúng website.

        Object hostname =
                result.get("hostname");

        if (
                !(hostname instanceof String host)

                || !expectedHostname
                        .equalsIgnoreCase(host)
        ) {

            throw new BadRequestException(
                    "CAPTCHA không thuộc website này"
            );
        }

        // Kiểm tra CAPTCHA đúng nghiệp vụ.

        if (
                !expectedAction.equals(
                        result.get("action")
                )
        ) {

            throw new BadRequestException(
                    "CAPTCHA không hợp lệ với yêu cầu này"
            );
        }
    }

    // =====================================================
    // HANDLE CLOUDFLARE CONNECTION ERRORS
    // =====================================================

    private void writeUnavailable(
            HttpServletResponse response
    ) throws Exception {

        response.setStatus(503);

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
                    "status": 503,
                    "message": "Hệ thống xác minh đang bận. Vui lòng thử lại sau."
                }
                """
        );
    }
}
