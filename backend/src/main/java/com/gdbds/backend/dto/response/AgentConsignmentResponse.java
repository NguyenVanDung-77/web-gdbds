package com.gdbds.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;


public record AgentConsignmentResponse(

        // =================================================
        // ID
        // =================================================

        Long id,


        // =================================================
        // TIÊU ĐỀ
        // =================================================

        String title,


        // =================================================
        // THÔNG TIN KHÁCH HÀNG
        // =================================================

        String fullName,

        String phone,

        String email,


        // =================================================
        // LOẠI GIAO DỊCH
        // =================================================

        TransactionType transactionType,


        // =================================================
        // LOẠI BẤT ĐỘNG SẢN
        // =================================================

        Long propertyTypeId,

        String propertyTypeName,


        // =================================================
        // DỰ ÁN
        // =================================================

        Long projectId,

        String projectName,


        // =================================================
        // ĐỊA CHỈ + VỊ TRÍ
        // =================================================

        String address,

        BigDecimal latitude,

        BigDecimal longitude,


        // =================================================
        // GIÁ
        // =================================================

        BigDecimal expectedPrice,

        Boolean priceNegotiable,


        // =================================================
        // DIỆN TÍCH
        // =================================================

        BigDecimal area,


        // =================================================
        // PHÒNG + TẦNG
        // =================================================

        Integer bedrooms,

        Integer bathrooms,

        Integer floor,


        // =================================================
        // HƯỚNG
        // =================================================

        Direction direction,

        Direction balconyDirection,


        // =================================================
        // NỘI THẤT
        // =================================================

        FurnitureStatus furnitureStatus,


        // =================================================
        // PHÁP LÝ
        // =================================================

        LegalStatus legalStatus,


        // =================================================
        // TRẠNG THÁI BẤT ĐỘNG SẢN
        //
        // AVAILABLE / RESERVED / SOLD / RENTED / HIDDEN
        // =================================================

        PropertyStatus propertyStatus,


        // =================================================
        // VIEW
        // =================================================

        String propertyView,


        // =================================================
        // MÔ TẢ
        // =================================================

        String description,


        // =================================================
        // TIỆN ÍCH
        // =================================================

        List<AmenityItem> amenities,


        // =================================================
        // TRẠNG THÁI XỬ LÝ HỒ SƠ
        // =================================================

        ConsignmentStatus status,


        // =================================================
        // AGENT
        // =================================================

        Long assignedAgentId,

        String assignedAgentName,


        // =================================================
        // THỜI GIAN XỬ LÝ
        // =================================================

        LocalDateTime claimedAt,

        LocalDateTime completedAt,


        // =================================================
        // THỜI GIAN TẠO / CẬP NHẬT
        // =================================================

        LocalDateTime createdAt,

        LocalDateTime updatedAt,


        // =================================================
        // HÌNH ẢNH
        // =================================================

        List<String> imageUrls

) {

    // =====================================================
    // TIỆN ÍCH TRẢ VỀ CHO FRONTEND AGENT
    //
    // Không cần tạo thêm DTO/file riêng.
    // =====================================================

    public record AmenityItem(

            Long id,

            String name

    ) {
    }
}