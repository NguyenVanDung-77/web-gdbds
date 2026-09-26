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
import com.gdbds.backend.dto.request.InquiryStatusUpdateRequest;
import com.gdbds.backend.dto.response.InquiryResponse;
import com.gdbds.backend.enums.InquiryStatus;
import com.gdbds.backend.service.InquiryService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/inquiries")
public class AdminInquiryController {

    private final InquiryService service;

    public AdminInquiryController(
            InquiryService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<InquiryResponse> getAll(
            @RequestParam(
                    required = false
            )
            InquiryStatus status
    ) {

        return service.getAll(status);
    }

    @GetMapping("/{id}")
    public InquiryResponse getById(
            @PathVariable Long id
    ) {

        return service.getById(id);
    }

    @PatchMapping("/{id}/status")
    public InquiryResponse updateStatus(
            @PathVariable Long id,
            @Valid
            @RequestBody
            InquiryStatusUpdateRequest request
    ) {

        return service.updateStatus(
                id,
                request
        );
    }

    @PatchMapping("/{id}/assign-agent")
    public InquiryResponse assignAgent(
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