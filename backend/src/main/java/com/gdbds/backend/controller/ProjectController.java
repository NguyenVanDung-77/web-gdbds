package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.ProjectResponse;
import com.gdbds.backend.service.ProjectService;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService service;

    public ProjectController(
            ProjectService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<ProjectResponse> getAllActive() {

        return service.getPublicList();
    }

    @GetMapping("/{slug}")
    public ProjectResponse getBySlug(
            @PathVariable String slug
    ) {

        return service.getPublicBySlug(slug);
    }
}