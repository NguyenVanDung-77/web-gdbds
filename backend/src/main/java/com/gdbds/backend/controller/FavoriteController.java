package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.FavoriteResponse;
import com.gdbds.backend.dto.response.FavoriteStatusResponse;
import com.gdbds.backend.service.FavoriteService;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteService service;

    public FavoriteController(
            FavoriteService service
    ) {
        this.service = service;
    }

    // =========================================
    // ADD
    // =========================================

    @PostMapping("/{propertyId}")
    public ResponseEntity<FavoriteResponse> add(
            @PathVariable Long propertyId
    ) {

        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        service.addFavorite(
                                propertyId
                        )
                );
    }

    // =========================================
    // GET MY FAVORITES
    // =========================================

    @GetMapping
    public List<FavoriteResponse> getMyFavorites() {

        return service.getMyFavorites();
    }

    // =========================================
    // CHECK
    // =========================================

    @GetMapping("/check/{propertyId}")
    public FavoriteStatusResponse check(
            @PathVariable Long propertyId
    ) {

        return service.checkFavorite(
                propertyId
        );
    }

    // =========================================
    // DELETE
    // =========================================

    @DeleteMapping("/{propertyId}")
    public ResponseEntity<Void> remove(
            @PathVariable Long propertyId
    ) {

        service.removeFavorite(
                propertyId
        );

        return ResponseEntity
                .noContent()
                .build();
    }
}