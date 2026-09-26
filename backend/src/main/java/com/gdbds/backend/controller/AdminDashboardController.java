package com.gdbds.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.DashboardResponse;
import com.gdbds.backend.service.DashboardService;

@RestController
@RequestMapping(
        "/api/admin/dashboard"
)
public class AdminDashboardController {

    private final DashboardService service;

    public AdminDashboardController(
            DashboardService service
    ) {
        this.service = service;
    }

    @GetMapping
    public DashboardResponse getDashboard() {

        return service.getDashboard();
    }
}