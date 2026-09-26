package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.PropertyResponse;
import com.gdbds.backend.service.PropertyService;

import com.gdbds.backend.dto.request.PropertySearchRequest;
import com.gdbds.backend.dto.response.PageResponse;
import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestParam;


@RestController
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyService service;

    public PropertyController(
            PropertyService service
    ) {
        this.service = service;
    }

    @GetMapping
    public PageResponse<PropertyResponse> search(
            @Valid
            @ModelAttribute
            PropertySearchRequest request
    ) {

        return service.searchPublic(
                request
        );
    }

    @GetMapping("/{slug}/similar")
    public List<PropertyResponse> getSimilar(
            @PathVariable String slug,

            @RequestParam(
                    defaultValue = "6"
            )
            int limit
    ) {

        return service.getSimilarBySlug(
                slug,
                limit
        );
    }


    @GetMapping("/{slug}")
    public PropertyResponse getBySlug(
            @PathVariable String slug
    ) {

        return service.getPublicBySlug(
                slug
        );
    }

   

}