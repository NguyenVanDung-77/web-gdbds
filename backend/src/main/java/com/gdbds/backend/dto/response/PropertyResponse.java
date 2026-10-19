
package com.gdbds.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyOccupancyStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.SaleTransferType;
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
        //
        // SALE
        // RENT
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


        // =================================================
        // ĐIỀU KIỆN HỢP ĐỒNG THUÊ - TRƯỜNG MỚI
        //
        // Tên trường: priceNoteText
        //
        // Chỉ sử dụng cho:
        // transactionType = RENT
        //
        // Không sử dụng cho:
        // transactionType = SALE
        //
        // Nội dung do Agent nhập tự do.
        //
        // Ví dụ:
        // - Hợp đồng tối thiểu 6 tháng.
        // - Hợp đồng 1 năm.
        // - Hợp đồng từ 6 tháng trở lên.
        // - Ưu tiên khách thuê dài hạn.
        //
        // Hiển thị ngay phía trên giá thuê
        // trong trang chi tiết bất động sản.
        //
        // Có thể NULL nếu Agent không nhập.
        //
        // Đồng bộ với:
        //
        // Property.java:
        // private String priceNoteText;
        //
        // PropertyRequest.java:
        // String priceNoteText
        //
        // Database:
        // price_note_text TEXT NULL
        //
        // PropertyService.java sẽ trả về NULL
        // đối với bất động sản SALE.
        // =================================================

        String priceNoteText,


        // =================================================
        // TIỀN TỆ
        // =================================================

        String currency,


        // =================================================
        // GIÁ THƯƠNG LƯỢNG
        // =================================================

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


        // ĐÃ SỬA:
        // Cho phép trả về tầng bằng chữ hoặc số.
        //
        // Ví dụ:
        // 15
        // Tầng trệt
        // Tầng lửng
        // Tầng 15 - 16
        // Penthouse

        String floor,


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
        //
        // NONE
        // BASIC
        // FULL
        // =================================================

        FurnitureStatus furnitureStatus,


        // =================================================
        // MÔ TẢ NỘI THẤT
        //
        // Agent nhập text chi tiết.
        //
        // Dùng cho cả:
        // SALE
        // RENT
        // =================================================

        String interiorDescription,


        // =================================================
        // TIỆN ÍCH TRONG TÒA NHÀ
        //
        // Agent nhập text tự do.
        //
        // Ví dụ:
        // Hồ bơi
        // Phòng gym
        // Bảo vệ 24/7
        // =================================================

        String buildingAmenitiesText,


        // =================================================
        // TIỆN ÍCH NGOẠI KHU
        //
        // Agent nhập text tự do.
        //
        // Ví dụ:
        // Siêu thị
        // Trường học
        // Công viên
        // =================================================

        String externalAmenitiesText,


        // =================================================
        // THÔNG TIN CHO THUÊ
        //
        // Chỉ sử dụng khi:
        // transactionType = RENT
        // =================================================


        // =================================================
        // SỐ THÁNG CỌC
        //
        // 1 -> Cọc 1 tháng
        // 2 -> Cọc 2 tháng
        // 3 -> Cọc 3 tháng
        // =================================================

        Integer depositMonths,


        // =================================================
        // CHU KỲ THANH TOÁN
        //
        // Đơn vị: tháng.
        //
        // 1 -> 1 tháng/lần
        // 2 -> 2 tháng/lần
        // 6 -> 6 tháng/lần
        // =================================================

        Integer paymentCycleMonths,


        // =================================================
        // CHI PHÍ HÀNG THÁNG / CHI PHÍ PHÁT SINH
        //
        // Agent nhập text tự do.
        //
        // Ví dụ:
        //
        // Phí quản lý: 15.000đ/m²/tháng
        // Điện: 4.000đ/kWh
        // Nước: theo giá nhà nước
        // Wi-Fi: 200.000đ/tháng
        // Giữ xe: 150.000đ/tháng
        // =================================================

        String monthlyCostsText,


        // =================================================
        // THÔNG TIN MUA BÁN / SANG NHƯỢNG
        //
        // Chỉ sử dụng khi:
        // transactionType = SALE
        // =================================================


        // =================================================
        // HÌNH THỨC MUA BÁN / SANG NHƯỢNG
        //
        // BOOK_TRANSFER
        // -> Sang sổ
        //
        // SALE_CONTRACT_TRANSFER
        // -> Sang HĐMB
        // =================================================

        SaleTransferType saleTransferType,


        // =================================================
        // PHÍ SANG NHƯỢNG
        //
        // Agent nhập text tự do.
        //
        // Ví dụ:
        //
        // Bên mua: Lệ phí trước bạ.
        // Bên bán: Thuế thu nhập cá nhân.
        // Phí công chứng: Hai bên thỏa thuận.
        // =================================================

        String transferFeeDescription,


        // =================================================
        // PHÍ SANG NHƯỢNG - BÊN MUA
        // =================================================

        String transferFeeBuyerText,


        // =================================================
        // PHÍ SANG NHƯỢNG - BÊN BÁN
        // =================================================

        String transferFeeSellerText,


        // =================================================
        // TÌNH TRẠNG SỬ DỤNG CĂN
        //
        // VACANT
        // -> Đang để trống
        //
        // LONG_TERM_CONTRACT
        // -> HĐ dài hạn
        //
        // BUSINESS
        // -> Kinh doanh
        //
        // OCCUPIED
        // -> Đang ở
        // =================================================

        PropertyOccupancyStatus occupancyStatus,


        // =================================================
        // PHÁP LÝ
        //
        // Giữ nguyên field cũ.
        //
        // PINK_BOOK
        // SALE_CONTRACT
        // WAITING_BOOK
        // OTHER
        // =================================================

        LegalStatus legalStatus,


        // =================================================
        // TRẠNG THÁI
        //
        // Đây là trạng thái hệ thống của BĐS.
        //
        // AVAILABLE
        // RESERVED
        // SOLD
        // RENTED
        // HIDDEN
        // =================================================

        PropertyStatus status,


        // =================================================
        // TÌNH TRẠNG BẤT ĐỘNG SẢN
        //
        // Hiển thị nội dung Tình trạng do Agent nhập.
        //
        // Áp dụng cho cả:
        // SALE - Mua bán
        // RENT - Cho thuê
        //
        // Ví dụ:
        // Căn hộ mới hoàn thiện, chưa qua sử dụng.
        // Nhà vừa sửa chữa và sơn lại.
        // Bàn giao nguyên trạng.
        //
        // Không thay thế PropertyStatus status.
        // Không thay thế occupancyStatus.
        // =================================================

        String propertyConditionText,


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
        // TIỆN ÍCH CŨ
        //
        // Giữ nguyên hệ thống amenities hiện tại.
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
