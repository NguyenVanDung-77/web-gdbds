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

import com.gdbds.backend.dto.request.PropertyTypeRequest;
import com.gdbds.backend.dto.response.PropertyTypeResponse;
import com.gdbds.backend.service.PropertyTypeService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/property-types")
public class AdminPropertyTypeController {

    private final PropertyTypeService service;

    public AdminPropertyTypeController(
            PropertyTypeService service
    ) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<PropertyTypeResponse> create(
            @Valid
            @RequestBody PropertyTypeRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(service.create(request));
    }

    @GetMapping
    public List<PropertyTypeResponse> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public PropertyTypeResponse getById(
            @PathVariable Long id
    ) {
        return service.getById(id);
    }

    @PutMapping("/{id}")
    public PropertyTypeResponse update(
            @PathVariable Long id,
            @Valid @RequestBody PropertyTypeRequest request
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