
package com.gdbds.backend.config;

import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig
        implements WebMvcConfigurer {

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    @Value("${app.frontend-base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    // =====================================================
    // CORS CONFIGURATION
    // =====================================================

    @Override
    public void addCorsMappings(
            CorsRegistry registry
    ) {

        registry

                .addMapping("/api/**")

                .allowedOrigins(
                        frontendBaseUrl
                )

                .allowedMethods(
                        "GET",
                        "POST",
                        "PUT",
                        "PATCH",
                        "DELETE",
                        "OPTIONS",
                        "HEAD"
                )

                .allowedHeaders(
                        "Authorization",
                        "Content-Type",
                        "Accept",
                        "X-Requested-With",
                        "X-Turnstile-Token"
                )

                .exposedHeaders(
                        "Retry-After"
                )

                .allowCredentials(false)

                .maxAge(3600);
    }

    // =====================================================
    // STATIC RESOURCE CONFIGURATION
    // =====================================================

    @Override
    public void addResourceHandlers(
            ResourceHandlerRegistry registry
    ) {

        String location =
                Paths.get(uploadDir)

                        .toAbsolutePath()

                        .normalize()

                        .toUri()

                        .toString();

        if (!location.endsWith("/")) {

            location += "/";
        }

        registry

                .addResourceHandler(
                        "/uploads/**"
                )

                .addResourceLocations(
                        location
                );
    }
}
