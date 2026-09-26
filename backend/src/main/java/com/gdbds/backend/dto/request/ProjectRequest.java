package com.gdbds.backend.dto.request;

import java.math.BigDecimal;
import java.util.Set;

import com.gdbds.backend.enums.RecordStatus;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProjectRequest(

        @NotBlank(message = "Tên dự án không được để trống")
        @Size(max = 255, message = "Tên dự án không được vượt quá 255 ký tự")
        String name,

        @NotBlank(message = "Slug dự án không được để trống")
        @Size(max = 255, message = "Slug không được vượt quá 255 ký tự")
        String slug,

        @Size(max = 50, message = "Mã dự án không được vượt quá 50 ký tự")
        String projectCode,

        @Size(max = 500, message = "Địa chỉ không được vượt quá 500 ký tự")
        String address,

        @Size(max = 255, message = "Tên chủ đầu tư không được vượt quá 255 ký tự")
        String developer,

        @DecimalMin(value = "-90.0", message = "Latitude phải >= -90")
        @DecimalMax(value = "90.0", message = "Latitude phải <= 90")
        BigDecimal latitude,

        @DecimalMin(value = "-180.0", message = "Longitude phải >= -180")
        @DecimalMax(value = "180.0", message = "Longitude phải <= 180")
        BigDecimal longitude,

        String description,

        String legalInfo,

        @Min(value = 1900, message = "Năm bàn giao không hợp lệ")
        @Max(value = 2100, message = "Năm bàn giao không hợp lệ")
        Integer handoverYear,

        RecordStatus status,

        Set<Long> amenityIds

) {
}