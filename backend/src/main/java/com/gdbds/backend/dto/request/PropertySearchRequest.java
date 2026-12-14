
package com.gdbds.backend.dto.request;

import java.math.BigDecimal;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyOccupancyStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.SaleTransferType;
import com.gdbds.backend.enums.TransactionType;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PropertySearchRequest {

    // TIM KIEM CO BAN

    @Size(max = 200)
    private String keyword;

    private TransactionType transactionType;

    @Positive
    private Long projectId;

    @Positive
    private Long propertyTypeId;

    @Size(max = 255)
    private String addressKeyword;

    // GIA BAN / GIA THUE

    @DecimalMin("0.0")
    private BigDecimal minPrice;

    @DecimalMin("0.0")
    private BigDecimal maxPrice;

    private Boolean priceNegotiable;

    // DIEN TICH

    @DecimalMin("0.0")
    private BigDecimal minArea;

    @DecimalMin("0.0")
    private BigDecimal maxArea;

    // PHONG NGU / PHONG TAM / TANG

    @Min(0)
    private Integer bedrooms;

    @Min(0)
    private Integer bathrooms;

    @Min(0)
    private Integer floor;

    // HUONG BAT DONG SAN

    private Direction direction;

    private Direction balconyDirection;

    // NOI THAT / PHAP LY

    private FurnitureStatus furnitureStatus;

    private LegalStatus legalStatus;

    @Size(max = 200)
    private String interiorKeyword;

    // TRANG THAI

    private PropertyStatus status;

    private Boolean featured;

    private Boolean verified;

    // KHONG GIAN VA MO TA

    @Size(max = 200)
    private String propertyViewKeyword;

    @Size(max = 200)
    private String descriptionKeyword;

    // TIEN ICH

    @Positive
    private Long amenityId;

    @Size(max = 200)
    private String buildingAmenitiesKeyword;

    @Size(max = 200)
    private String externalAmenitiesKeyword;

    // DIEU KIEN CHO THUE

    @Min(0)
    private Integer minDepositMonths;

    @Min(0)
    private Integer maxDepositMonths;

    @Min(1)
    private Integer paymentCycleMonths;

    @Size(max = 200)
    private String monthlyCostsKeyword;

    // DIEU KIEN MUA BAN

    private SaleTransferType saleTransferType;

    private PropertyOccupancyStatus occupancyStatus;

    @Size(max = 200)
    private String transferFeeKeyword;

    // PHAN TRANG

    @Min(
            value = 0,
            message = "Trang không được âm"
    )
    @Max(
            value = 1000,
            message = "Số trang vượt quá giới hạn"
    )
    private int page = 0;

    @Min(
            value = 1,
            message = "Số lượng mỗi trang phải lớn hơn 0"
    )
    @Max(
            value = 100,
            message = "Tối đa 100 bất động sản mỗi trang"
    )
    private int size = 12;

    // SAP XEP

    @Size(max = 50)
    private String sortBy = "createdAt";

    @Size(max = 4)
    private String sortDir = "desc";
}
