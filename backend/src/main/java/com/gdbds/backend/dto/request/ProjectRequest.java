package com.gdbds.backend.dto.request;

import java.math.BigDecimal;
import java.util.Set;

import com.gdbds.backend.enums.ProjectSaleStatus;
import com.gdbds.backend.enums.RecordStatus;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectRequest(

        // =====================================================
        // TÊN DỰ ÁN
        // =====================================================

        @NotBlank(message = "Tên dự án không được để trống")
        @Size(
                max = 255,
                message = "Tên dự án không được vượt quá 255 ký tự"
        )
        String name,


        // =====================================================
        // SLUG
        // =====================================================

        @NotBlank(message = "Slug dự án không được để trống")
        @Size(
                max = 255,
                message = "Slug không được vượt quá 255 ký tự"
        )
        String slug,


        // =====================================================
        // MÃ DỰ ÁN
        // =====================================================

        @Size(
                max = 50,
                message = "Mã dự án không được vượt quá 50 ký tự"
        )
        String projectCode,


        // =====================================================
        // ĐỊA CHỈ
        // =====================================================

        @Size(
                max = 500,
                message = "Địa chỉ không được vượt quá 500 ký tự"
        )
        String address,


        // =====================================================
        // CHỦ ĐẦU TƯ
        // =====================================================

        @Size(
                max = 255,
                message = "Tên chủ đầu tư không được vượt quá 255 ký tự"
        )
        String developer,


        // =====================================================
        // VỊ TRÍ
        // =====================================================

        @DecimalMin(
                value = "-90.0",
                message = "Latitude phải >= -90"
        )
        @DecimalMax(
                value = "90.0",
                message = "Latitude phải <= 90"
        )
        BigDecimal latitude,


        @DecimalMin(
                value = "-180.0",
                message = "Longitude phải >= -180"
        )
        @DecimalMax(
                value = "180.0",
                message = "Longitude phải <= 180"
        )
        BigDecimal longitude,


        // =====================================================
        // TỔNG QUAN DỰ ÁN
        // =====================================================

        @Size(
                max = 20000,
                message = "Tổng quan dự án không được vượt quá 20000 ký tự"
        )
        String description,


        // =====================================================
        // MẶT BẰNG
        // =====================================================

        @Size(
                max = 20000,
                message = "Thông tin mặt bằng không được vượt quá 20000 ký tự"
        )
        String floorPlanInfo,


        // =====================================================
        // QUY MÔ
        // =====================================================

        @Size(
                max = 10000,
                message = "Thông tin quy mô không được vượt quá 10000 ký tự"
        )
        String scaleInfo,


        // =====================================================
        // GIÁ
        // =====================================================

        @Size(
                max = 10000,
                message = "Thông tin giá không được vượt quá 10000 ký tự"
        )
        String priceInfo,


        // =====================================================
        // PHÁP LÝ
        // =====================================================

        @Size(
                max = 20000,
                message = "Thông tin pháp lý không được vượt quá 20000 ký tự"
        )
        String legalInfo,


        // =====================================================
        // NĂM BÀN GIAO
        // =====================================================

        @Min(
                value = 1900,
                message = "Năm bàn giao không hợp lệ"
        )
        @Max(
                value = 2100,
                message = "Năm bàn giao không hợp lệ"
        )
        Integer handoverYear,


        // =====================================================
        // TÌNH TRẠNG DỰ ÁN
        //
        // UPCOMING
        // SELLING
        // HANDED_OVER
        // =====================================================

        ProjectSaleStatus saleStatus,


        // =====================================================
        // TRẠNG THÁI HIỂN THỊ
        //
        // ACTIVE
        // INACTIVE
        // =====================================================

        RecordStatus status,


        // =====================================================
        // TIỆN ÍCH
        // =====================================================

        Set<Long> amenityIds

) {
}