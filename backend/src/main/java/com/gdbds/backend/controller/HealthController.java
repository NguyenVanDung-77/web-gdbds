
package com.gdbds.backend.controller;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.Map;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    HealthController.class
            );

    private final DataSource dataSource;

    private final String buildSha;

    public HealthController(
            DataSource dataSource,
            @Value("${app.build.sha:unknown}") String buildSha
    ) {

        this.dataSource = dataSource;
        this.buildSha = buildSha;
    }

    @GetMapping
    public ResponseEntity<Map<String, String>> health() {

        try (
                Connection connection =
                        dataSource.getConnection()
        ) {

            if (!connection.isValid(2)) {

                return ResponseEntity
                        .status(HttpStatus.SERVICE_UNAVAILABLE)
                        .body(
                                Map.of(
                                        "status", "ERROR",
                                        "sha", buildSha
                                )
                        );
            }

            return ResponseEntity.ok(
                    Map.of(
                            "status", "OK",
                            "sha", buildSha
                    )
            );

        } catch (SQLException exception) {

            // Chỉ ghi lỗi vào log nội bộ
            logger.warn(
                    "Health check failed: database unavailable"
            );

            // Không trả thông tin database ra Internet
            return ResponseEntity
                    .status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(
                            Map.of(
                                    "status", "ERROR",
                                    "sha", buildSha
                            )
                    );
        }
    }
}
