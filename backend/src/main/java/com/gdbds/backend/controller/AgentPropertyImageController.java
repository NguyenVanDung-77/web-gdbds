
package com.gdbds.backend.controller;

import java.net.URI;
import java.util.List;
import java.util.Objects;

import org.springframework.beans.factory.annotation.Value;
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

import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.ResourceNotFoundException;

import com.gdbds.backend.service.PropertyImageService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/agent/properties/{propertyId}/images")
public class AgentPropertyImageController {

    private final PropertyImageService propertyImageService;

    private final String cloudName;

    public AgentPropertyImageController(

            PropertyImageService propertyImageService,

            @Value("${cloudinary.cloud-name:}")
            String cloudName

    ) {

        this.propertyImageService =
                propertyImageService;

        this.cloudName =
                cloudName;
    }

    // =====================================================
    // GET IMAGES
    // =====================================================

    @GetMapping
    public ResponseEntity<List<ImageResponse>> getImages(
            @PathVariable Long propertyId
    ) {

        return ResponseEntity.ok(
                propertyImageService
                        .getAdminImages(propertyId)
        );
    }

    // =====================================================
    // ADD EXTERNAL IMAGE URL
    // =====================================================

    @PostMapping
    public ResponseEntity<ImageResponse> addImage(

            @PathVariable Long propertyId,

            @Valid @RequestBody ImageRequest request

    ) {

        validateExternalUrl(
                request.imageUrl()
        );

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
    // UPLOAD IMAGES
    // =====================================================

    @PostMapping("/upload")
    public ResponseEntity<List<ImageResponse>> uploadImages(

            @PathVariable Long propertyId,

            @RequestParam("files") MultipartFile[] files

    ) {

        if (
                files == null
                || files.length == 0
                || files.length > 20
        ) {

            throw new BadRequestException(
                    "Mỗi lần chỉ được tải từ 1 đến 20 ảnh"
            );
        }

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
    // UPDATE IMAGE
    // =====================================================

    @PutMapping("/{imageId}")
    public ResponseEntity<ImageResponse> updateImage(

            @PathVariable Long propertyId,

            @PathVariable Long imageId,

            @Valid @RequestBody ImageRequest request

    ) {

        ImageResponse existingImage =
                propertyImageService
                        .getAdminImages(propertyId)
                        .stream()
                        .filter(image ->
                                Objects.equals(
                                        image.id(),
                                        imageId
                                )
                        )
                        .findFirst()
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy ảnh"
                                )
                        );

        // Giữ nguyên URL ảnh hiện có để cập nhật
        // mô tả, thứ tự và trạng thái ảnh đại diện.

        if (!Objects.equals(
                existingImage.imageUrl(),
                request.imageUrl().trim()
        )) {

            validateExternalUrl(
                    request.imageUrl()
            );
        }

        return ResponseEntity.ok(
                propertyImageService.update(
                        propertyId,
                        imageId,
                        request
                )
        );
    }

    // =====================================================
    // DELETE IMAGE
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

    // =====================================================
    // VALIDATE EXTERNAL IMAGE URL
    // =====================================================

    private void validateExternalUrl(
            String value
    ) {

        if (
                value == null
                || value.isBlank()
                || value.length() > 1000
        ) {

            throw new BadRequestException(
                    "URL ảnh không hợp lệ"
            );
        }

        URI uri;

        try {

            uri = URI.create(value.trim());

        } catch (IllegalArgumentException exception) {

            throw new BadRequestException(
                    "URL ảnh không hợp lệ"
            );
        }

        if (
                !"https".equalsIgnoreCase(uri.getScheme())

                || uri.getHost() == null

                || uri.getUserInfo() != null

                || uri.getFragment() != null
        ) {

            throw new BadRequestException(
                    "URL ảnh bên ngoài phải sử dụng HTTPS"
            );
        }

        // Không cho gắn thủ công URL ảnh thuộc
        // tài khoản Cloudinary của hệ thống.

        String path = uri.getPath();

        if (
                "res.cloudinary.com"
                        .equalsIgnoreCase(uri.getHost())

                && cloudName != null

                && !cloudName.isBlank()

                && path != null

                && path.startsWith(
                        "/" + cloudName.trim() + "/"
                )
        ) {

            throw new BadRequestException(
                    "Ảnh nội bộ phải được tải lên bằng chức năng upload"
            );
        }
    }
}
