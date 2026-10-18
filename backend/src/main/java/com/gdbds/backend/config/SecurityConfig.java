package com.gdbds.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.gdbds.backend.security.JwtAccessDeniedHandler;
import com.gdbds.backend.security.JwtAuthenticationEntryPoint;
import com.gdbds.backend.security.JwtAuthenticationFilter;

import org.springframework.security.config.Customizer;


@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter
            jwtAuthenticationFilter;

    private final JwtAuthenticationEntryPoint
            authenticationEntryPoint;

    private final JwtAccessDeniedHandler
            accessDeniedHandler;


    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            JwtAuthenticationEntryPoint authenticationEntryPoint,
            JwtAccessDeniedHandler accessDeniedHandler
    ) {

        this.jwtAuthenticationFilter =
                jwtAuthenticationFilter;

        this.authenticationEntryPoint =
                authenticationEntryPoint;

        this.accessDeniedHandler =
                accessDeniedHandler;
    }


    // =====================================================
    // PASSWORD ENCODER
    // =====================================================

    @Bean
    public PasswordEncoder passwordEncoder() {

        return new BCryptPasswordEncoder(
                12
        );
    }


    // =====================================================
    // SECURITY FILTER CHAIN
    // =====================================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http

                // =================================================
                // API SỬ DỤNG JWT
                // =================================================

.cors(
        Customizer.withDefaults()
)
                .csrf(
                        AbstractHttpConfigurer::disable
                )

                .formLogin(
                        AbstractHttpConfigurer::disable
                )

                .httpBasic(
                        AbstractHttpConfigurer::disable
                )


                // =================================================
                // KHÔNG DÙNG HTTP SESSION
                // =================================================

                .sessionManagement(
                        session ->
                                session.sessionCreationPolicy(
                                        SessionCreationPolicy.STATELESS
                                )
                )


                // =================================================
                // XỬ LÝ 401 / 403
                // =================================================

                .exceptionHandling(
                        exception ->
                                exception

                                        .authenticationEntryPoint(
                                                authenticationEntryPoint
                                        )

                                        .accessDeniedHandler(
                                                accessDeniedHandler
                                        )
                )


                // =================================================
                // PHÂN QUYỀN
                // =================================================

                .authorizeHttpRequests(
                        auth -> auth


                                // =========================================
                                // SYSTEM PUBLIC
                                // =========================================

                                .requestMatchers(
                                        "/error",
                                        "/api/health"
                                )
                                .permitAll()


                                // =========================================
                                // AUTH PUBLIC
                                //
                                // Không cần JWT vì đây là nơi tạo JWT.
                                //
                                // 1. Register thường
                                // 2. Login email/password
                                // 3. Login Google
                                // =========================================

                                .requestMatchers(
                                        HttpMethod.POST,

                                        "/api/auth/register",
                                        "/api/auth/login",
                                        "/api/auth/google"
                                )
                                .permitAll()


                                // =========================================
                                // PUBLIC AUTO TRANSLATION
                                // Khách chưa đăng nhập vẫn được dịch ngôn ngữ
                                // =========================================

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/i18n/translate"
                                )
                                .permitAll()

                                // =========================================
                                // WEBSITE PUBLIC
                                //
                                // Khách chưa đăng nhập vẫn được xem:
                                // - Bất động sản
                                // - Dự án
                                // - Loại BĐS
                                // - Tiện ích
                                // - Tin tức
                                // =========================================

                                .requestMatchers(
                                        HttpMethod.GET,

                                        "/api/properties/**",
                                        "/api/projects/**",
                                        "/api/property-types/**",
                                        "/api/amenities/**",
                                        "/api/articles/**"
                                )
                                .permitAll()


                                // =========================================
                                // ẢNH PUBLIC
                                // =========================================

                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/uploads/**"
                                )
                                .permitAll()


                                // =========================================
                                // YÊU CẦU TƯ VẤN
                                //
                                // Hiện tại vẫn cho phép khách chưa login
                                // gửi yêu cầu tư vấn.
                                //
                                // Agent sẽ xử lý qua /api/agent/**
                                // =========================================

                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/inquiries"
                                )
                                .permitAll()


                                // =========================================
                                // KÝ GỬI BẤT ĐỘNG SẢN
                                //
                                // BẮT BUỘC PHẢI ĐĂNG NHẬP.
                                //
                                // Có thể login bằng:
                                // - Email + Password
                                // - Google
                                //
                                // Cả hai đều nhận JWT GDBDS.
                                // =========================================

                                .requestMatchers(
                                        HttpMethod.POST,

                                        "/api/consignments",
                                        "/api/consignments/submit"
                                )
                                .authenticated()


                                // =========================================
                                // ADMIN DASHBOARD
                                // =========================================

                                .requestMatchers(
                                        "/api/admin/dashboard",
                                        "/api/admin/dashboard/**"
                                )
                                .hasRole(
                                        "ADMIN"
                                )


                                // =========================================
                                // ADMIN - USERS
                                // =========================================

                                .requestMatchers(
                                        "/api/admin/users",
                                        "/api/admin/users/**"
                                )
                                .hasRole(
                                        "ADMIN"
                                )


                                // =========================================
                                // ADMIN - AGENTS
                                //
                                // Admin được:
                                // USER → AGENT
                                // AGENT → USER
                                // BLOCK / ACTIVE...
                                // =========================================

                                .requestMatchers(
                                        "/api/admin/agents",
                                        "/api/admin/agents/**"
                                )
                                .hasRole(
                                        "ADMIN"
                                )


                                // =========================================
                                // CHẶN ADMIN BUSINESS API CŨ
                                //
                                // Admin KHÔNG quản lý:
                                // - properties
                                // - projects
                                // - images
                                // - inquiries
                                // - consignments
                                //
                                // Các nghiệp vụ trên chuyển sang Agent.
                                // =========================================

                                .requestMatchers(
                                        "/api/admin/**"
                                )
                                .denyAll()


                                // =========================================
                                // AGENT BUSINESS API
                                //
                                // Chỉ tài khoản role AGENT.
                                //
                                // Ví dụ:
                                //
                                // /api/agent/properties/**
                                // /api/agent/projects/**
                                // /api/agent/consignments/**
                                // /api/agent/inquiries/**
                                // =========================================

                                .requestMatchers(
                                        "/api/agent/**"
                                )
                                .hasRole(
                                        "AGENT"
                                )


                                // =========================================
                                // FAVORITES
                                //
                                // USER phải login.
                                // =========================================

                                .requestMatchers(
                                        "/api/favorites/**"
                                )
                                .authenticated()


                                // =========================================
                                // USER PROFILE
                                //
                                // Ví dụ:
                                //
                                // GET /api/users/me
                                // PUT /api/users/change-password
                                //
                                // Rơi xuống authenticated().
                                // =========================================


                                // =========================================
                                // API CÒN LẠI
                                //
                                // Bắt buộc có JWT.
                                //
                                // LUÔN PHẢI ĐẶT CUỐI CÙNG.
                                // =========================================

                                .anyRequest()
                                .authenticated()
                )


                // =================================================
                // JWT FILTER
                // =================================================

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );


        return http.build();
    }
}