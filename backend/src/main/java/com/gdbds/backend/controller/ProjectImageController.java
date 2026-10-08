package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.response.ProjectImageResponse;
import com.gdbds.backend.enums.ProjectImageType;
import com.gdbds.backend.service.ProjectImageService;


@RestController
@RequestMapping(
        "/api/projects/{projectId}/images"
)
public class ProjectImageController {

    // =====================================================
    // SERVICE
    // =====================================================

    private final ProjectImageService
            projectImageService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public ProjectImageController(
            ProjectImageService projectImageService
    ) {

        this.projectImageService =
                projectImageService;
    }


    // =====================================================
    // PUBLIC
    // LẤY TẤT CẢ ẢNH CỦA DỰ ÁN
    //
    // GET
    // /api/projects/{projectId}/images
    //
    // User chỉ được xem ảnh khi Project ACTIVE.
    //
    // Trả về:
    //
    // COVER
    // OVERVIEW
    // FLOOR_PLAN
    // GALLERY
    // =====================================================

    @GetMapping
    public ResponseEntity<List<ProjectImageResponse>> getImages(
            @PathVariable
            Long projectId
    ) {

        return ResponseEntity.ok(
                projectImageService
                        .getPublicProjectImages(
                                projectId
                        )
        );
    }


    // =====================================================
    // PUBLIC
    // LẤY ẢNH THEO LOẠI
    //
    // GET
    // /api/projects/{projectId}/images/type/{imageType}
    //
    // Ví dụ:
    //
    // /type/COVER
    // /type/OVERVIEW
    // /type/FLOOR_PLAN
    // /type/GALLERY
    //
    // Trước tiên gọi getPublicProjectImages()
    // để đảm bảo project phải ACTIVE.
    // Sau đó mới lọc theo imageType.
    // =====================================================

    @GetMapping(
            "/type/{imageType}"
    )
    public ResponseEntity<List<ProjectImageResponse>> getImagesByType(

            @PathVariable
            Long projectId,

            @PathVariable
            ProjectImageType imageType

    ) {

        List<ProjectImageResponse> images =
                projectImageService
                        .getPublicProjectImages(
                                projectId
                        )
                        .stream()
                        .filter(
                                image ->
                                        image.imageType()
                                                == imageType
                        )
                        .toList();


        return ResponseEntity.ok(
                images
        );
    }
}