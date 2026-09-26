package com.gdbds.backend.controller;

import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.util.LinkedHashMap;
import java.util.Map;

import javax.sql.DataSource;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {

        Map<String, Object> response = new LinkedHashMap<>();

        try (
                Connection connection = dataSource.getConnection()
        ) {

            DatabaseMetaData metaData = connection.getMetaData();

            response.put("status", "OK");
            response.put("backend", "RUNNING");
            response.put("database", "CONNECTED");
            response.put("databaseName", connection.getCatalog());
            response.put("databaseServer", metaData.getDatabaseProductName());

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            response.put("status", "ERROR");
            response.put("backend", "RUNNING");
            response.put("database", "DISCONNECTED");
            response.put("message", e.getMessage());

            return ResponseEntity
                    .status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(response);
        }
    }
}