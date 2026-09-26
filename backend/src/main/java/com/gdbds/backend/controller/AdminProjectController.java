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

import com.gdbds.backend.dto.request.ProjectRequest;
import com.gdbds.backend.dto.response.ProjectResponse;
import com.gdbds.backend.service.ProjectService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/projects")
public class AdminProjectController {

    private final ProjectService service;

    public AdminProjectController(
            ProjectService service
    ) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<ProjectResponse> create(
            @Valid
            @RequestBody ProjectRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        service.create(request)
                );
    }

    @GetMapping
    public List<ProjectResponse> getAll() {

        return service.getAll();
    }

    @GetMapping("/{id}")
    public ProjectResponse getById(
            @PathVariable Long id
    ) {

        return service.getById(id);
    }

    @PutMapping("/{id}")
    public ProjectResponse update(
            @PathVariable Long id,

            @Valid
            @RequestBody ProjectRequest request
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

        service.deactivate(id);

        return ResponseEntity
                .noContent()
                .build();
    }
}