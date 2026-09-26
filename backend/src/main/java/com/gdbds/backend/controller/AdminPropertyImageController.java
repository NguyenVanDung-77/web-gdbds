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

import com.gdbds.backend.dto.request.ImageRequest;
import com.gdbds.backend.dto.response.ImageResponse;
import com.gdbds.backend.service.PropertyImageService;

import jakarta.validation.Valid;

import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping(
        "/api/admin/properties/{propertyId}/images"
)
public class AdminPropertyImageController {

    private final PropertyImageService service;

    public AdminPropertyImageController(
            PropertyImageService service
    ) {
        this.service = service;
    }

    @GetMapping
    public List<ImageResponse> getAll(
            @PathVariable Long propertyId
    ) {

        return service.getAdminImages(
                propertyId
        );
    }

    @PostMapping
    public ResponseEntity<ImageResponse> add(
            @PathVariable Long propertyId,

            @Valid
            @RequestBody
            ImageRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        service.add(
                                propertyId,
                                request
                        )
                );
    }

    @PutMapping("/{imageId}")
    public ImageResponse update(
            @PathVariable Long propertyId,
            @PathVariable Long imageId,

            @Valid
            @RequestBody
            ImageRequest request
    ) {

        return service.update(
                propertyId,
                imageId,
                request
        );
    }

    @DeleteMapping("/{imageId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long propertyId,
            @PathVariable Long imageId
    ) {

        service.delete(
                propertyId,
                imageId
        );

        return ResponseEntity
                .noContent()
                .build();
    }

    @PostMapping(
                value = "/upload",
                consumes =
                        MediaType.MULTIPART_FORM_DATA_VALUE
        )
        public ResponseEntity<List<ImageResponse>>
        upload(
                @PathVariable
                Long propertyId,

                @RequestParam("files")
                MultipartFile[] files
        ) {

        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        service.upload(
                                propertyId,
                                files
                        )
                );
        }
}