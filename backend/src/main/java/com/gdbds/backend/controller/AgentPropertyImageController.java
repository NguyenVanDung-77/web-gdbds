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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.gdbds.backend.dto.request.ImageRequest;
import com.gdbds.backend.dto.response.ImageResponse;
import com.gdbds.backend.service.PropertyImageService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/agent/properties/{propertyId}/images")
public class AgentPropertyImageController {


    private final PropertyImageService propertyImageService;


    public AgentPropertyImageController(
            PropertyImageService propertyImageService
    ) {

        this.propertyImageService =
                propertyImageService;
    }


    // =====================================================
    // DANH SÁCH ẢNH BĐS
    // =====================================================

    @GetMapping
    public ResponseEntity<List<ImageResponse>> getImages(
            @PathVariable Long propertyId
    ) {

        return ResponseEntity.ok(
                propertyImageService.getAdminImages(
                        propertyId
                )
        );
    }


    // =====================================================
    // THÊM ẢNH BẰNG URL
    // =====================================================

    @PostMapping
    public ResponseEntity<ImageResponse> addImage(
            @PathVariable Long propertyId,
            @Valid @RequestBody ImageRequest request
    ) {

        ImageResponse response =
                propertyImageService.add(
                        propertyId,
                        request
                );


        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // =====================================================
    // UPLOAD NHIỀU ẢNH TỪ MÁY
    // =====================================================

    @PostMapping("/upload")
    public ResponseEntity<List<ImageResponse>> uploadImages(
            @PathVariable Long propertyId,
            @RequestParam("files") MultipartFile[] files
    ) {

        List<ImageResponse> response =
                propertyImageService.upload(
                        propertyId,
                        files
                );


        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }


    // =====================================================
    // CẬP NHẬT ẢNH
    //
    // Có thể:
    // - đổi mô tả
    // - đổi thứ tự
    // - đặt làm ảnh đại diện
    // =====================================================

    @PutMapping("/{imageId}")
    public ResponseEntity<ImageResponse> updateImage(
            @PathVariable Long propertyId,
            @PathVariable Long imageId,
            @Valid @RequestBody ImageRequest request
    ) {

        ImageResponse response =
                propertyImageService.update(
                        propertyId,
                        imageId,
                        request
                );


        return ResponseEntity.ok(
                response
        );
    }


    // =====================================================
    // XÓA ẢNH
    // =====================================================

    @DeleteMapping("/{imageId}")
    public ResponseEntity<Void> deleteImage(
            @PathVariable Long propertyId,
            @PathVariable Long imageId
    ) {

        propertyImageService.delete(
                propertyId,
                imageId
        );


        return ResponseEntity
                .noContent()
                .build();
    }
}