package com.gdbds.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.lang.reflect.Proxy;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.Map;

import javax.sql.DataSource;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import com.gdbds.backend.controller.HealthController;

@SpringBootTest(
        properties = {
                "app.build.sha=test-sha"
        }
)
class HealthControllerIntegrationTest {

    @Autowired
    private DataSource dataSource;

    @Autowired
    private HealthController healthController;

    @Test
    void startsWithWorkingDatabaseConnectionAndExposesHealthPayload()
            throws Exception {

        try (Connection connection = dataSource.getConnection()) {
            assertTrue(connection.isValid(2));
            assertNotNull(connection.getMetaData().getDatabaseProductName());
        }

        ResponseEntity<Map<String, String>> response =
                healthController.health();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("OK", response.getBody().get("status"));
        assertEquals("test-sha", response.getBody().get("sha"));
    }

    @Test
    void healthReturnsServiceUnavailableWhenDatabaseIsDown() {

        DataSource unavailable = (DataSource) Proxy.newProxyInstance(
                DataSource.class.getClassLoader(),
                new Class<?>[] { DataSource.class },
                (proxy, method, args) -> {
                    if ("getConnection".equals(method.getName())) {
                        throw new SQLException("fixture database unavailable");
                    }
                    throw new UnsupportedOperationException(
                            method.getName()
                    );
                }
        );

        HealthController unavailableController =
                new HealthController(unavailable, "test-sha");

        ResponseEntity<Map<String, String>> response =
                unavailableController.health();

        assertEquals(
                HttpStatus.SERVICE_UNAVAILABLE,
                response.getStatusCode()
        );
        assertNotNull(response.getBody());
        assertEquals("ERROR", response.getBody().get("status"));
        assertEquals("test-sha", response.getBody().get("sha"));
    }
}
