package com.gdbds.backend.dto.request;

import java.math.BigDecimal;
import java.util.Set;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PropertyRequest(

        @NotBlank(message = "Mã bất động sản không được để trống")
        @Size(max = 50, message = "Mã BĐS không được vượt quá 50 ký tự")
        String code,

        @NotBlank(message = "Tiêu đề không được để trống")
        @Size(max = 255, message = "Tiêu đề không được vượt quá 255 ký tự")
        String title,

        @NotBlank(message = "Slug không được để trống")
        @Size(max = 255, message = "Slug không được vượt quá 255 ký tự")
        String slug,

        Long projectId,

        @NotNull(message = "Loại bất động sản không được để trống")
        Long propertyTypeId,

        @NotNull(message = "Loại giao dịch không được để trống")
        TransactionType transactionType,

        @NotNull(message = "Giá không được để trống")
        @DecimalMin(
                value = "0.01",
                message = "Giá phải lớn hơn 0"
        )
        BigDecimal price,

        @Size(max = 3, message = "Currency tối đa 3 ký tự")
        String currency,

        Boolean priceNegotiable,

        @DecimalMin(
                value = "0.01",
                message = "Diện tích phải lớn hơn 0"
        )
        BigDecimal area,

        @Min(value = 0, message = "Số phòng ngủ không được âm")
        Integer bedrooms,

        @Min(value = 0, message = "Số phòng WC không được âm")
        Integer bathrooms,

        Integer floor,

        Direction direction,

        Direction balconyDirection,

        @Size(max = 150, message = "View không được vượt quá 150 ký tự")
        String propertyView,

        FurnitureStatus furnitureStatus,

        LegalStatus legalStatus,

        PropertyStatus status,

        String description,

        Boolean featured,

        Set<Long> amenityIds

) {
}