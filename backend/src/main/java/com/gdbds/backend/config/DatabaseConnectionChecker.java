package com.gdbds.backend.config;

import java.sql.Connection;
import java.sql.DatabaseMetaData;

import javax.sql.DataSource;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class DatabaseConnectionChecker {

    private final DataSource dataSource;

    public DatabaseConnectionChecker(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void checkDatabaseConnection() {

        try (
                Connection connection = dataSource.getConnection()
        ) {

            DatabaseMetaData metaData = connection.getMetaData();

            System.out.println();
            System.out.println("============================================================");
            System.out.println("             KET NOI DATABASE THANH CONG");
            System.out.println("============================================================");
            System.out.println();
            System.out.println(" Database : " + connection.getCatalog());
            System.out.println(" Server   : " + metaData.getDatabaseProductName());
            System.out.println(" Version  : " + metaData.getDatabaseProductVersion());
            System.out.println(" User     : " + metaData.getUserName());
            System.out.println();
            System.out.println(" Backend  : http://localhost:8080");
            System.out.println(" Status   : RUNNING");
            System.out.println();
            System.out.println("============================================================");
            System.out.println();

        } catch (Exception e) {

            System.err.println();
            System.err.println("============================================================");
            System.err.println("              KET NOI DATABASE THAT BAI");
            System.err.println("============================================================");
            System.err.println();
            System.err.println(" Nguyen nhan : " + e.getMessage());
            System.err.println();
            System.err.println(" Hay kiem tra:");
            System.err.println(" - MySQL trong XAMPP da START chua");
            System.err.println(" - Database web_gdbds co ton tai khong");
            System.err.println(" - Port co phai 3306 khong");
            System.err.println(" - Username/password MySQL");
            System.err.println(" - application.properties");
            System.err.println();
            System.err.println("============================================================");
            System.err.println();
        }
    }
}