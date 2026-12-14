
package com.gdbds.backend.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter;

import com.gdbds.backend.security.ApiRateLimitFilter;
import com.gdbds.backend.security.JwtAccessDeniedHandler;
import com.gdbds.backend.security.JwtAuthenticationEntryPoint;
import com.gdbds.backend.security.JwtAuthenticationFilter;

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

        return new BCryptPasswordEncoder(12);
    }

    // =====================================================
    // TRÁNH ĐĂNG KÝ JWT FILTER HAI LẦN
    // =====================================================

    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter>
            jwtFilterRegistration() {

        FilterRegistrationBean<JwtAuthenticationFilter>
                registration =
                new FilterRegistrationBean<>(
                        jwtAuthenticationFilter
                );

        registration.setEnabled(false);

        return registration;
    }

    // =====================================================
    // SECURITY FILTER CHAIN
    // =====================================================

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {

        http

                // CORS
                .cors(Customizer.withDefaults())

                // API sử dụng JWT Bearer,
                // không xác thực bằng cookie
                .csrf(AbstractHttpConfigurer::disable)

                .formLogin(AbstractHttpConfigurer::disable)

                .httpBasic(AbstractHttpConfigurer::disable)

                .logout(AbstractHttpConfigurer::disable)

                // Không sử dụng HTTP Session
                .sessionManagement(
                        session ->
                                session.sessionCreationPolicy(
                                        SessionCreationPolicy.STATELESS
                                )
                )

                // =================================================
                // SECURITY HEADERS
                // =================================================

                .headers(
                        headers -> headers

                                .contentTypeOptions(
                                        Customizer.withDefaults()
                                )

                                .frameOptions(
                                        frame -> frame.deny()
                                )

                                .cacheControl(
                                        Customizer.withDefaults()
                                )

                                .referrerPolicy(
                                        referrer ->
                                                referrer.policy(
                                                        ReferrerPolicyHeaderWriter
                                                                .ReferrerPolicy
                                                                .STRICT_ORIGIN_WHEN_CROSS_ORIGIN
                                                )
                                )
                )

                // =================================================
                // XỬ LÝ LỖI 401 VÀ 403
                // =================================================

                .exceptionHandling(
                        exception -> exception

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

                                // Health Check
                                .requestMatchers(
                                        "/error",
                                        "/api/health"
                                )
                                .permitAll()

                                // Đăng ký, đăng nhập
                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/auth/register",
                                        "/api/auth/login",
                                        "/api/auth/google"
                                )
                                .permitAll()

                                // Dịch thuật
                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/i18n/translate"
                                )
                                .permitAll()

                                // Website công khai
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/api/properties/**",
                                        "/api/projects/**",
                                        "/api/property-types/**",
                                        "/api/amenities/**",
                                        "/api/articles/**"
                                )
                                .permitAll()

                                // Hình ảnh công khai
                                .requestMatchers(
                                        HttpMethod.GET,
                                        "/uploads/**"
                                )
                                .permitAll()

                                // Gửi yêu cầu tư vấn
                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/inquiries"
                                )
                                .permitAll()

                                // Ký gửi phải đăng nhập
                                .requestMatchers(
                                        HttpMethod.POST,
                                        "/api/consignments",
                                        "/api/consignments/submit"
                                )
                                .authenticated()

                                // ADMIN DASHBOARD
                                .requestMatchers(
                                        "/api/admin/dashboard",
                                        "/api/admin/dashboard/**"
                                )
                                .hasRole("ADMIN")

                                // ADMIN quản lý tài khoản
                                .requestMatchers(
                                        "/api/admin/users",
                                        "/api/admin/users/**"
                                )
                                .hasRole("ADMIN")

                                // ADMIN quản lý Agent
                                .requestMatchers(
                                        "/api/admin/agents",
                                        "/api/admin/agents/**"
                                )
                                .hasRole("ADMIN")

                                // Chặn API Admin cũ
                                .requestMatchers(
                                        "/api/admin/**"
                                )
                                .denyAll()

                                // Nghiệp vụ Agent
                                .requestMatchers(
                                        "/api/agent/**"
                                )
                                .hasRole("AGENT")

                                // Yêu thích bất động sản
                                .requestMatchers(
                                        "/api/favorites/**"
                                )
                                .authenticated()

                                // API còn lại phải đăng nhập
                                .anyRequest()
                                .authenticated()
                )

                // =================================================
                // JWT AUTHENTICATION FILTER
                // =================================================

                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                )

                // =================================================
                // RATE LIMIT FILTER
                // =================================================

                .addFilterBefore(
                        new ApiRateLimitFilter(),
                        JwtAuthenticationFilter.class
                );

        return http.build();
    }
}
