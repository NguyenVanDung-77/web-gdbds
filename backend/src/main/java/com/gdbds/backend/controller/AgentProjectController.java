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

import com.gdbds.backend.dto.request.ProjectRequest;
import com.gdbds.backend.dto.response.ProjectResponse;
import com.gdbds.backend.service.ProjectService;

import jakarta.validation.Valid;


@RestController
@RequestMapping("/api/agent/projects")
public class AgentProjectController {

    // =====================================================
    // SERVICE
    // =====================================================

    private final ProjectService
            projectService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public AgentProjectController(
            ProjectService projectService
    ) {

        this.projectService =
                projectService;
    }


    // =====================================================
    // DANH SÁCH TẤT CẢ DỰ ÁN
    //
    // GET /api/agent/projects
    //
    // Agent được xem:
    // - ACTIVE
    // - INACTIVE
    //
    // Khác với User chỉ xem ACTIVE.
    // =====================================================

    @GetMapping
    public ResponseEntity<List<ProjectResponse>> getAll() {

        return ResponseEntity.ok(
                projectService.getAll()
        );
    }


    // =====================================================
    // CHI TIẾT DỰ ÁN
    //
    // GET /api/agent/projects/{id}
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<ProjectResponse> getById(
            @PathVariable
            Long id
    ) {

        return ResponseEntity.ok(
                projectService.getById(
                        id
                )
        );
    }


    // =====================================================
    // THÊM DỰ ÁN
    //
    // POST /api/agent/projects
    // =====================================================

    @PostMapping
    public ResponseEntity<ProjectResponse> create(

            @Valid
            @RequestBody
            ProjectRequest request

    ) {

        ProjectResponse response =
                projectService.create(
                        request
                );


        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        response
                );
    }


    // =====================================================
    // CẬP NHẬT DỰ ÁN
    //
    // PUT /api/agent/projects/{id}
    //
    // Có thể cập nhật:
    //
    // - Tên
    // - Slug
    // - Mã dự án
    // - Địa chỉ
    // - Chủ đầu tư
    // - Latitude / Longitude
    // - Tổng quan
    // - Mặt bằng
    // - Quy mô
    // - Giá
    // - Pháp lý
    // - Năm bàn giao
    // - Trạng thái mở bán
    // - Trạng thái hiển thị
    // - Tiện ích
    // =====================================================

    @PutMapping("/{id}")
    public ResponseEntity<ProjectResponse> update(

            @PathVariable
            Long id,

            @Valid
            @RequestBody
            ProjectRequest request

    ) {

        return ResponseEntity.ok(
                projectService.update(
                        id,
                        request
                )
        );
    }


    // =====================================================
    // ẨN DỰ ÁN / SOFT DELETE
    //
    // DELETE /api/agent/projects/{id}
    //
    // KHÔNG xóa record khỏi database.
    //
    // Chỉ chuyển:
    //
    // ACTIVE
    //   ↓
    // INACTIVE
    //
    // Các Property đang thuộc Project
    // vẫn giữ nguyên project_id.
    // =====================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deactivate(
            @PathVariable
            Long id
    ) {

        projectService.deactivate(
                id
        );


        return ResponseEntity
                .noContent()
                .build();
    }
}