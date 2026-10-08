
package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.gdbds.backend.dto.request.ConsignmentCreateRequest;
import com.gdbds.backend.dto.response.ConsignmentResponse;
import com.gdbds.backend.service.ConsignmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/consignments")
public class ConsignmentController {

    private final ConsignmentService service;

    public ConsignmentController(
            ConsignmentService service
    ) {
        this.service = service;
    }

    // USER GUI YEU CAU KY GUI BAT DONG SAN
    // Anh khong con bat buoc.

    @PostMapping(
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ConsignmentResponse> create(
            @Valid
            @RequestPart("request")
            ConsignmentCreateRequest request,

            @RequestPart(
                    value = "images",
                    required = false
            )
            List<MultipartFile> images
    ) {

        List<MultipartFile> uploadedImages =
                images == null
                        ? List.of()
                        : images;

        ConsignmentResponse response =
                service.create(
                        request,
                        uploadedImages
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
