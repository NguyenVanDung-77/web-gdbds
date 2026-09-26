package com.gdbds.backend.controller;

import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.PropertyStatusUpdateRequest;
import com.gdbds.backend.dto.response.PropertyModerationResponse;
import com.gdbds.backend.service.AdminPropertyManagementService;

import jakarta.validation.Valid;

@RestController
@RequestMapping(
        "/api/admin/properties"
)
public class AdminPropertyManagementController {

    private final AdminPropertyManagementService service;

    public AdminPropertyManagementController(
            AdminPropertyManagementService service
    ) {
        this.service = service;
    }

    // =========================================
    // STATUS
    // =========================================

    @PatchMapping("/{id}/status")
    public PropertyModerationResponse updateStatus(

            @PathVariable Long id,

            @Valid
            @RequestBody
            PropertyStatusUpdateRequest request
    ) {

        return service.updateStatus(
                id,
                request
        );
    }

    // =========================================
    // VERIFY
    // =========================================

    @PatchMapping("/{id}/verify")
    public PropertyModerationResponse verify(
            @PathVariable Long id
    ) {

        return service.verify(id);
    }

    // =========================================
    // UNVERIFY
    // =========================================

    @PatchMapping("/{id}/unverify")
    public PropertyModerationResponse unverify(
            @PathVariable Long id
    ) {

        return service.unverify(id);
    }
}