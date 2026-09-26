package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.AmenityResponse;
import com.gdbds.backend.service.AmenityService;

@RestController
@RequestMapping("/api/amenities")
public class AmenityController {

    private final AmenityService service;

    public AmenityController(
            AmenityService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<AmenityResponse> getAllActive() {
        return service.getPublicList();
    }
}