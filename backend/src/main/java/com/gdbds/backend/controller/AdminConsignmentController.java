package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.AssignAgentRequest;
import com.gdbds.backend.dto.request.ConsignmentStatusUpdateRequest;
import com.gdbds.backend.dto.response.ConsignmentResponse;
import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.service.ConsignmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/consignments")
public class AdminConsignmentController {

    private final ConsignmentService service;

    public AdminConsignmentController(
            ConsignmentService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<ConsignmentResponse> getAll(
            @RequestParam(
                    required = false
            )
            ConsignmentStatus status
    ) {

        return service.getAll(status);
    }

    @GetMapping("/{id}")
    public ConsignmentResponse getById(
            @PathVariable Long id
    ) {

        return service.getById(id);
    }

    @PatchMapping("/{id}/status")
    public ConsignmentResponse updateStatus(
            @PathVariable Long id,

            @Valid
            @RequestBody
            ConsignmentStatusUpdateRequest request
    ) {

        return service.updateStatus(
                id,
                request
        );
    }

    @PatchMapping("/{id}/assign-agent")
    public ConsignmentResponse assignAgent(
            @PathVariable Long id,

            @Valid
            @RequestBody
            AssignAgentRequest request
    ) {

        return service.assignAgent(
                id,
                request
        );
    }
}