package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.ImageResponse;
import com.gdbds.backend.service.ProjectImageService;

@RestController
@RequestMapping(
        "/api/projects/{projectId}/images"
)
public class ProjectImageController {

    private final ProjectImageService service;

    public ProjectImageController(
            ProjectImageService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<ImageResponse> getImages(
            @PathVariable Long projectId
    ) {

        return service.getPublicImages(
                projectId
        );
    }
}