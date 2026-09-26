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

import com.gdbds.backend.dto.request.PropertyRequest;
import com.gdbds.backend.dto.response.PropertyResponse;
import com.gdbds.backend.service.PropertyService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/properties")
public class AdminPropertyController {

    private final PropertyService service;

    public AdminPropertyController(
            PropertyService service
    ) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<PropertyResponse> create(
            @Valid
            @RequestBody PropertyRequest request
    ) {

        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        service.create(request)
                );
    }

    @GetMapping
    public List<PropertyResponse> getAll() {

        return service.getAllAdmin();
    }

    @GetMapping("/{id}")
    public PropertyResponse getById(
            @PathVariable Long id
    ) {

        return service.getById(id);
    }

    @PutMapping("/{id}")
    public PropertyResponse update(
            @PathVariable Long id,

            @Valid
            @RequestBody PropertyRequest request
    ) {

        return service.update(
                id,
                request
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id
    ) {

        service.softDelete(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}