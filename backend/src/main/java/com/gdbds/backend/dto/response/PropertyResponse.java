package com.gdbds.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;


public record PropertyResponse(

        // =================================================
        // ID
        // =================================================

        Long id,


        // =================================================
        // MÃ BẤT ĐỘNG SẢN
        // =================================================

        String code,


        // =================================================
        // TIÊU ĐỀ
        // =================================================

        String title,


        // =================================================
        // SLUG
        // =================================================

        String slug,


        // =================================================
        // DỰ ÁN
        // =================================================

        ProjectSummaryResponse project,


        // =================================================
        // LOẠI BẤT ĐỘNG SẢN
        // =================================================

        PropertyTypeResponse propertyType,


        // =================================================
        // LOẠI GIAO DỊCH
        // =================================================

        TransactionType transactionType,


        // =================================================
        // ĐỊA CHỈ + VỊ TRÍ
        // =================================================

        String address,

        BigDecimal latitude,

        BigDecimal longitude,


        // =================================================
        // GIÁ
        // =================================================

        BigDecimal price,

        String currency,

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
        // VIEW
        // =================================================

        String propertyView,


        // =================================================
        // NỘI THẤT
        // =================================================

        FurnitureStatus furnitureStatus,


        // =================================================
        // PHÁP LÝ
        // =================================================

        LegalStatus legalStatus,


        // =================================================
        // TRẠNG THÁI
        // =================================================

        PropertyStatus status,


        // =================================================
        // XÁC MINH
        // =================================================

        Boolean verified,


        // =================================================
        // MÔ TẢ
        // =================================================

        String description,


        // =================================================
        // NỔI BẬT
        // =================================================

        Boolean featured,


        // =================================================
        // TIỆN ÍCH
        // =================================================

        List<AmenityResponse> amenities,


        // =================================================
        // THỜI GIAN
        // =================================================

        LocalDateTime publishedAt,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}