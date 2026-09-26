package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.ImageResponse;
import com.gdbds.backend.service.PropertyImageService;

@RestController
@RequestMapping(
        "/api/properties/{propertyId}/images"
)
public class PropertyImageController {

    private final PropertyImageService service;

    public PropertyImageController(
            PropertyImageService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<ImageResponse> getImages(
            @PathVariable Long propertyId
    ) {

        return service.getPublicImages(
                propertyId
        );
    }
}