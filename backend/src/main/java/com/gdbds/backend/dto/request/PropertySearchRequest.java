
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

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class PropertySearchRequest {

    // ==========================================
    // 1. TIM KIEM CO BAN
    // ==========================================

    // Ten BDS, ma BDS, ten du an...
    private String keyword;

    // SALE = Ban
    // RENT = Thue
    private TransactionType transactionType;

    // Du an
    @Positive
    private Long projectId;

    // Loai bat dong san
    @Positive
    private Long propertyTypeId;

    // Tim kiem dia chi
    private String addressKeyword;


    // ==========================================
    // 2. GIA BAN / GIA THUE
    // ==========================================

    @DecimalMin(
            value = "0.0",
            message = "Giá tối thiểu không được âm"
    )
    private BigDecimal minPrice;

    @DecimalMin(
            value = "0.0",
            message = "Giá tối đa không được âm"
    )
    private BigDecimal maxPrice;

    // Co thuong luong hay khong
    private Boolean priceNegotiable;


    // ==========================================
    // 3. DIEN TICH
    // ==========================================

    @DecimalMin(
            value = "0.0",
            message = "Diện tích tối thiểu không được âm"
    )
    private BigDecimal minArea;

    @DecimalMin(
            value = "0.0",
            message = "Diện tích tối đa không được âm"
    )
    private BigDecimal maxArea;


    // ==========================================
    // 4. PHONG NGU / PHONG TAM / TANG
    // ==========================================

    @Min(
            value = 0,
            message = "Số phòng ngủ không được âm"
    )
    private Integer bedrooms;

    @Min(
            value = 0,
            message = "Số phòng tắm không được âm"
    )
    private Integer bathrooms;

    @Min(
            value = 0,
            message = "Số tầng không được âm"
    )
    private Integer floor;


    // ==========================================
    // 5. HUONG BAT DONG SAN
    // ==========================================

    private Direction direction;

    // Huong ban cong
    private Direction balconyDirection;


    // ==========================================
    // 6. NOI THAT / PHAP LY
    // ==========================================

    private FurnitureStatus furnitureStatus;

    private LegalStatus legalStatus;

    // Tim theo noi dung mo ta noi that
    private String interiorKeyword;


    // ==========================================
    // 7. TRANG THAI BAT DONG SAN
    // ==========================================

    // Public chi hien thi trang thai duoc phep
    private PropertyStatus status;

    // BDS noi bat
    private Boolean featured;

    // BDS da xac minh
    private Boolean verified;


    // ==========================================
    // 8. KHONG GIAN VA MO TA
    // ==========================================

    // Tim theo tam nhin: bien, nui, song...
    private String propertyViewKeyword;

    // Tim theo noi dung mo ta
    private String descriptionKeyword;


    // ==========================================
    // 9. TIEN ICH
    // ==========================================

    // Chon mot tien ich trong danh sach
    @Positive
    private Long amenityId;

    // Tim theo tien ich trong toa nha
    private String buildingAmenitiesKeyword;

    // Tim theo tien ich ngoai khu
    private String externalAmenitiesKeyword;


    // ==========================================
    // 10. DIEU KIEN CHO THUE
    // Chi su dung khi transactionType = RENT
    // ==========================================

    // Tien coc it nhat bao nhieu thang
    @Min(
            value = 0,
            message = "Số tháng cọc không được âm"
    )
    private Integer minDepositMonths;

    // Tien coc nhieu nhat bao nhieu thang
    @Min(
            value = 0,
            message = "Số tháng cọc không được âm"
    )
    private Integer maxDepositMonths;

    // Chu ky thanh toan
    // Vi du: 1, 2, 3, 6, 12 thang/lan
    @Min(
            value = 1,
            message = "Chu kỳ thanh toán phải lớn hơn 0"
    )
    private Integer paymentCycleMonths;

    // Tim trong phan chi phi hang thang
    // Vi du: phi quan ly, wifi, giu xe...
    private String monthlyCostsKeyword;


    // ==========================================
    // 11. DIEU KIEN MUA BAN
    // Chi su dung khi transactionType = SALE
    // ==========================================

    // BOOK_TRANSFER = Sang so
    // SALE_CONTRACT_TRANSFER = Sang HDMB
    private SaleTransferType saleTransferType;

    // VACANT = De trong
    // LONG_TERM_CONTRACT = HD dai han
    // BUSINESS = Dang kinh doanh
    // OCCUPIED = Dang o
    private PropertyOccupancyStatus occupancyStatus;

    // Tim theo phi sang nhuong
    private String transferFeeKeyword;


    // ==========================================
    // 12. PHAN TRANG
    // ==========================================

    @Min(
            value = 0,
            message = "Trang không được âm"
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


    // ==========================================
    // 13. SAP XEP
    // ==========================================

    private String sortBy = "createdAt";

    private String sortDir = "desc";
}
