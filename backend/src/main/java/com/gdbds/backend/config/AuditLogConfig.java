
package com.gdbds.backend.config;

import org.springframework.context.annotation.Configuration;

import org.springframework.web.servlet.config.annotation.InterceptorRegistry;

import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.gdbds.backend.security.AuditLogInterceptor;

@Configuration
public class AuditLogConfig
        implements WebMvcConfigurer {

    private final AuditLogInterceptor
            auditLogInterceptor;

    public AuditLogConfig(
            AuditLogInterceptor auditLogInterceptor
    ) {

        this.auditLogInterceptor =
                auditLogInterceptor;
    }

    @Override
    public void addInterceptors(
            InterceptorRegistry registry
    ) {

        registry

                .addInterceptor(
                        auditLogInterceptor
                )

                .addPathPatterns(
                        "/api/**"
                );
    }
}
