package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.PropertyTypeResponse;
import com.gdbds.backend.service.PropertyTypeService;

@RestController
@RequestMapping("/api/property-types")
public class PropertyTypeController {

    private final PropertyTypeService service;

    public PropertyTypeController(
            PropertyTypeService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<PropertyTypeResponse> getAllActive() {
        return service.getPublicList();
    }
}