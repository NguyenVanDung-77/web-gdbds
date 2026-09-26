package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.AmenityRequest;
import com.gdbds.backend.dto.response.AmenityResponse;
import com.gdbds.backend.service.AmenityService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/amenities")
public class AdminAmenityController {

    private final AmenityService service;

    public AdminAmenityController(
            AmenityService service
    ) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<AmenityResponse> create(
            @Valid
            @RequestBody AmenityRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.create(request));
    }

    @GetMapping
    public List<AmenityResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public AmenityResponse getById(
            @PathVariable Long id
    ) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public AmenityResponse update(
            @PathVariable Long id,
            @Valid @RequestBody AmenityRequest request
    ) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id
    ) {

        service.deactivate(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}