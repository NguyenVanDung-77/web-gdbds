package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.gdbds.backend.dto.response.ProjectImageResponse;
import com.gdbds.backend.enums.ProjectImageType;
import com.gdbds.backend.service.ProjectImageService;


@RestController
@RequestMapping(
        "/api/agent/projects/{projectId}/images"
)
public class AgentProjectImageController {

    // =====================================================
    // SERVICE
    // =====================================================

    private final ProjectImageService
            projectImageService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public AgentProjectImageController(
            ProjectImageService projectImageService
    ) {

        this.projectImageService =
                projectImageService;
    }


    // =====================================================
    // DANH SÁCH TẤT CẢ ẢNH CỦA DỰ ÁN
    //
    // GET
    // /api/agent/projects/{projectId}/images
    //
    // Trả về đầy đủ:
    //
    // - COVER
    // - OVERVIEW
    // - FLOOR_PLAN
    // - GALLERY
    // =====================================================

    @GetMapping
    public ResponseEntity<List<ProjectImageResponse>> getAll(
            @PathVariable
            Long projectId
    ) {

        return ResponseEntity.ok(
                projectImageService.getProjectImages(
                        projectId
                )
        );
    }


    // =====================================================
    // DANH SÁCH ẢNH THEO LOẠI
    //
    // GET
    // /api/agent/projects/{projectId}/images/type/{imageType}
    //
    // Ví dụ:
    //
    // /type/COVER
    // /type/OVERVIEW
    // /type/FLOOR_PLAN
    // /type/GALLERY
    // =====================================================

    @GetMapping(
            "/type/{imageType}"
    )
    public ResponseEntity<List<ProjectImageResponse>> getByType(

            @PathVariable
            Long projectId,

            @PathVariable
            ProjectImageType imageType

    ) {

        return ResponseEntity.ok(
                projectImageService.getImagesByType(
                        projectId,
                        imageType
                )
        );
    }


    // =====================================================
    // UPLOAD ẢNH THEO LOẠI
    //
    // POST
    // /api/agent/projects/{projectId}/images/upload
    //
    // multipart/form-data
    //
    // imageType:
    //
    // COVER
    // OVERVIEW
    // FLOOR_PLAN
    // GALLERY
    //
    // files:
    // file ảnh
    //
    // Ví dụ:
    //
    // imageType = OVERVIEW
    //
    // files = tong-quan-1.jpg
    // files = tong-quan-2.jpg
    //
    // Lưu ý:
    //
    // COVER chỉ được upload
    // 1 ảnh mỗi lần.
    // =====================================================

    @PostMapping(
            value = "/upload",
            consumes =
                    MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<List<ProjectImageResponse>> upload(

            @PathVariable
            Long projectId,

            @RequestParam("imageType")
            ProjectImageType imageType,

            @RequestParam("files")
            MultipartFile[] files

    ) {

        List<ProjectImageResponse> images =
                projectImageService.uploadByType(
                        projectId,
                        imageType,
                        files
                );


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        images
                );
    }


    // =====================================================
    // CẬP NHẬT THÔNG TIN ẢNH
    //
    // PATCH
    // /api/agent/projects/{projectId}/images/{imageId}
    //
    // Các field đều KHÔNG bắt buộc.
    //
    // Có thể cập nhật:
    //
    // imageType
    // altText
    // sortOrder
    // primary
    //
    // Ví dụ:
    //
    // imageType = FLOOR_PLAN
    // sortOrder = 1
    //
    // Hoặc:
    //
    // imageType = COVER
    // primary = true
    //
    // Nếu primary = true
    // thì Service tự chuyển ảnh thành COVER.
    // =====================================================

    @PatchMapping(
            "/{imageId}"
    )
    public ResponseEntity<ProjectImageResponse> updateMetadata(

            @PathVariable
            Long projectId,

            @PathVariable
            Long imageId,

            @RequestParam(
                    required = false
            )
            ProjectImageType imageType,

            @RequestParam(
                    required = false
            )
            String altText,

            @RequestParam(
                    required = false
            )
            Integer sortOrder,

            @RequestParam(
                    required = false
            )
            Boolean primary

    ) {

        ProjectImageResponse response =
                projectImageService.updateMetadata(
                        projectId,
                        imageId,
                        imageType,
                        altText,
                        sortOrder,
                        primary
                );


        return ResponseEntity.ok(
                response
        );
    }


    // =====================================================
    // XÓA ẢNH
    //
    // DELETE
    // /api/agent/projects/{projectId}/images/{imageId}
    //
    // Service sẽ:
    //
    // 1. Xóa record trong database
    // 2. Xóa file local / Cloudinary
    //
    // Nếu ảnh bị xóa là primary:
    // Service sẽ tự tìm COVER phù hợp khác.
    // =====================================================

    @DeleteMapping(
            "/{imageId}"
    )
    public ResponseEntity<Void> delete(

            @PathVariable
            Long projectId,

            @PathVariable
            Long imageId

    ) {

        projectImageService.delete(
                projectId,
                imageId
        );


        return ResponseEntity
                .noContent()
                .build();
    }
}