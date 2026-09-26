package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.TransactionType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class PropertySearchRequest {

    private String keyword;

    private TransactionType transactionType;

    private Long projectId;

    private Long propertyTypeId;

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Giá tối thiểu không được âm"
    )
    private BigDecimal minPrice;

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Giá tối đa không được âm"
    )
    private BigDecimal maxPrice;

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Diện tích tối thiểu không được âm"
    )
    private BigDecimal minArea;

    @DecimalMin(
            value = "0.0",
            inclusive = true,
            message = "Diện tích tối đa không được âm"
    )
    private BigDecimal maxArea;

    @Min(
            value = 0,
            message = "Số phòng ngủ không được âm"
    )
    private Integer bedrooms;

    @Min(
            value = 0,
            message = "Số phòng WC không được âm"
    )
    private Integer bathrooms;

    private Direction direction;

    private FurnitureStatus furnitureStatus;

    private LegalStatus legalStatus;

    private Boolean featured;

    @Min(
            value = 0,
            message = "Page không được âm"
    )
    private int page = 0;

    @Min(
            value = 1,
            message = "Size phải >= 1"
    )
    @Max(
            value = 100,
            message = "Size không được vượt quá 100"
    )
    private int size = 12;

    private String sortBy = "createdAt";

    private String sortDir = "desc";
}