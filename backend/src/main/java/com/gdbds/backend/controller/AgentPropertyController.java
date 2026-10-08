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

import com.gdbds.backend.dto.request.PropertyRequest;
import com.gdbds.backend.dto.response.PropertyResponse;
import com.gdbds.backend.service.PropertyService;

import jakarta.validation.Valid;


/**
 * =========================================================
 * AGENT PROPERTY CONTROLLER
 *
 * API quản lý bất động sản dành cho AGENT.
 *
 * SecurityConfig đã bảo vệ:
 *
 * /api/agent/**
 *
 * và chỉ role AGENT mới truy cập được.
 *
 * =========================================================
 */
@RestController
@RequestMapping("/api/agent/properties")
public class AgentPropertyController {

    // =====================================================
    // SERVICE
    // =====================================================

    private final PropertyService
            propertyService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public AgentPropertyController(
            PropertyService propertyService
    ) {

        this.propertyService =
                propertyService;
    }


    // =====================================================
    // DANH SÁCH BẤT ĐỘNG SẢN
    //
    // GET /api/agent/properties
    //
    // Agent được xem toàn bộ BĐS chưa bị soft delete.
    //
    // Bao gồm:
    // - AVAILABLE
    // - RESERVED
    // - SOLD
    // - RENTED
    // - HIDDEN
    // ...
    // =====================================================

    @GetMapping
    public ResponseEntity<List<PropertyResponse>> getAll() {

        return ResponseEntity.ok(
                propertyService.getAllAdmin()
        );
    }


    // =====================================================
    // CHI TIẾT BẤT ĐỘNG SẢN THEO ID
    //
    // GET /api/agent/properties/{id}
    // =====================================================

    @GetMapping("/{id}")
    public ResponseEntity<PropertyResponse> getById(
            @PathVariable
            Long id
    ) {

        return ResponseEntity.ok(
                propertyService.getById(
                        id
                )
        );
    }


    // =====================================================
    // THÊM BẤT ĐỘNG SẢN
    //
    // POST /api/agent/properties
    //
    // Trong PropertyRequest có:
    //
    // Long projectId
    //
    // projectId có thể:
    //
    // null
    // -> BĐS không thuộc dự án
    //
    // hoặc:
    //
    // 5
    // -> BĐS thuộc Project ID = 5
    // =====================================================

    @PostMapping
    public ResponseEntity<PropertyResponse> create(

            @Valid
            @RequestBody
            PropertyRequest request

    ) {

        PropertyResponse response =
                propertyService.create(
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
    // CẬP NHẬT BẤT ĐỘNG SẢN
    //
    // PUT /api/agent/properties/{id}
    //
    // Agent có thể đổi:
    //
    // projectId = null
    //
    // để BĐS không còn thuộc Project.
    //
    // Hoặc:
    //
    // projectId = 3
    //
    // để chuyển BĐS sang Project ID = 3.
    // =====================================================

    @PutMapping("/{id}")
    public ResponseEntity<PropertyResponse> update(

            @PathVariable
            Long id,

            @Valid
            @RequestBody
            PropertyRequest request

    ) {

        return ResponseEntity.ok(
                propertyService.update(
                        id,
                        request
                )
        );
    }


    // =====================================================
    // SOFT DELETE BẤT ĐỘNG SẢN
    //
    // DELETE /api/agent/properties/{id}
    //
    // PropertyService.softDelete()
    // sẽ:
    //
    // status = HIDDEN
    // deletedAt = thời gian hiện tại
    //
    // Không xóa record vật lý khỏi database.
    // =====================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable
            Long id
    ) {

        propertyService.softDelete(
                id
        );


        return ResponseEntity
                .noContent()
                .build();
    }
}