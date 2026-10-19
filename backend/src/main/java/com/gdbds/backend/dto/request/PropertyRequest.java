
package com.gdbds.backend.dto.request;

import java.math.BigDecimal;
import java.util.Set;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyOccupancyStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.SaleTransferType;
import com.gdbds.backend.enums.TransactionType;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;


/**
 * =========================================================
 * PROPERTY REQUEST
 *
 * Dùng cho:
 *
 * - Agent thêm BĐS
 * - Agent cập nhật BĐS
 *
 * Một BĐS có thể:
 *
 * projectId = null
 * -> Không thuộc dự án
 *
 * projectId = 1
 * -> Thuộc dự án có ID = 1
 * =========================================================
 */
public record PropertyRequest(

        // =================================================
        // MÃ BẤT ĐỘNG SẢN
        // =================================================

        @NotBlank(
                message = "Mã bất động sản không được để trống"
        )
        @Size(
                max = 50,
                message = "Mã BĐS không được vượt quá 50 ký tự"
        )
        String code,


        // =================================================
        // TIÊU ĐỀ
        // =================================================

        @NotBlank(
                message = "Tiêu đề không được để trống"
        )
        @Size(
                max = 255,
                message = "Tiêu đề không được vượt quá 255 ký tự"
        )
        String title,


        // =================================================
        // SLUG
        // =================================================

        @NotBlank(
                message = "Slug không được để trống"
        )
        @Size(
                max = 255,
                message = "Slug không được vượt quá 255 ký tự"
        )
        String slug,


        // =================================================
        // DỰ ÁN
        //
        // Có thể NULL.
        //
        // null:
        // BĐS độc lập, không thuộc dự án.
        //
        // Có giá trị:
        // BĐS thuộc Project tương ứng.
        // =================================================

        Long projectId,


        // =================================================
        // LOẠI BẤT ĐỘNG SẢN
        // =================================================

        @NotNull(
                message = "Loại bất động sản không được để trống"
        )
        Long propertyTypeId,


        // =================================================
        // LOẠI GIAO DỊCH
        //
        // SALE
        // RENT
        // =================================================

        @NotNull(
                message = "Loại giao dịch không được để trống"
        )
        TransactionType transactionType,


        // =================================================
        // ĐỊA CHỈ
        //
        // Đây là địa chỉ riêng của Property.
        //
        // Không phụ thuộc hoàn toàn vào Project vì:
        //
        // - Có BĐS không thuộc dự án.
        // - BĐS trong cùng dự án có thể có vị trí cụ thể
        //   khác nhau.
        // =================================================

        @Size(
                max = 500,
                message = "Địa chỉ không được vượt quá 500 ký tự"
        )
        String address,


        // =================================================
        // LATITUDE
        // =================================================

        @DecimalMin(
                value = "-90.0",
                message = "Latitude phải từ -90 đến 90"
        )
        @DecimalMax(
                value = "90.0",
                message = "Latitude phải từ -90 đến 90"
        )
        BigDecimal latitude,


        // =================================================
        // LONGITUDE
        // =================================================

        @DecimalMin(
                value = "-180.0",
                message = "Longitude phải từ -180 đến 180"
        )
        @DecimalMax(
                value = "180.0",
                message = "Longitude phải từ -180 đến 180"
        )
        BigDecimal longitude,


        // =================================================
        // GIÁ
        // =================================================

        @NotNull(
                message = "Giá không được để trống"
        )
        @DecimalMin(
                value = "0.01",
                message = "Giá phải lớn hơn 0"
        )
        BigDecimal price,


        // =================================================
        // ĐIỀU KIỆN HỢP ĐỒNG THUÊ - TRƯỜNG MỚI
        //
        // Tên field: priceNoteText
        //
        // Chỉ sử dụng cho:
        // transactionType = RENT
        //
        // KHÔNG sử dụng cho:
        // transactionType = SALE
        //
        // Agent nhập nội dung bằng text tự do.
        //
        // Ví dụ:
        //
        // Hợp đồng tối thiểu 6 tháng.
        // Hợp đồng 1 năm.
        // Hợp đồng từ 6 tháng trở lên.
        // Ưu tiên khách thuê dài hạn.
        // Thời hạn hợp đồng theo thỏa thuận.
        //
        // Nội dung sẽ hiển thị ngay phía trên
        // giá cho thuê ở trang chi tiết BĐS.
        //
        // Có thể NULL nếu Agent không nhập.
        //
        // Giới hạn tối đa 1000 ký tự.
        //
        // Đồng bộ với:
        //
        // Property.java:
        // private String priceNoteText;
        //
        // Database:
        // price_note_text TEXT NULL
        //
        // LƯU Ý:
        // PropertyService.java sẽ chịu trách nhiệm
        // chỉ lưu trường này khi giao dịch là RENT.
        //
        // Nếu giao dịch là SALE thì lưu NULL.
        // =================================================

        @Size(
                max = 1000,
                message = "Điều kiện hợp đồng thuê không được vượt quá 1000 ký tự"
        )
        String priceNoteText,


        // =================================================
        // TIỀN TỆ
        //
        // Mặc định frontend sẽ gửi VND.
        // =================================================

        @Size(
                max = 3,
                message = "Currency tối đa 3 ký tự"
        )
        String currency,


        // =================================================
        // GIÁ THƯƠNG LƯỢNG
        // =================================================

        Boolean priceNegotiable,


        // =================================================
        // DIỆN TÍCH
        // =================================================

        @DecimalMin(
                value = "0.01",
                message = "Diện tích phải lớn hơn 0"
        )
        BigDecimal area,


        // =================================================
        // PHÒNG NGỦ
        // =================================================

        @Min(
                value = 0,
                message = "Số phòng ngủ không được âm"
        )
        Integer bedrooms,


        // =================================================
        // PHÒNG WC
        // =================================================

        @Min(
                value = 0,
                message = "Số phòng WC không được âm"
        )
        Integer bathrooms,


        // =================================================
        // TẦNG
        //
        // ĐÃ CHỈNH SỬA:
        // Cho phép Agent nhập tầng bằng chữ hoặc số.
        //
        // Ví dụ:
        // 15
        // Tầng trệt
        // Tầng lửng
        // Tầng 15 - 16
        // Penthouse
        // Tầng cao
        //
        // Đồng bộ với:
        // Property.java -> String floor
        // MySQL -> VARCHAR(100)
        // =================================================

        @Size(
                max = 100,
                message = "Thông tin tầng tối đa 100 ký tự"
        )
        String floor,


        // =================================================
        // HƯỚNG NHÀ
        // =================================================

        Direction direction,


        // =================================================
        // HƯỚNG BAN CÔNG
        //
        // Giữ lại để tương thích dữ liệu cũ.
        // Frontend không cần hiển thị.
        // =================================================

        Direction balconyDirection,


        // =================================================
        // VIEW
        // =================================================

        @Size(
                max = 150,
                message = "View không được vượt quá 150 ký tự"
        )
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
        // Agent nhập nội dung chi tiết.
        //
        // Dùng cho cả:
        // SALE
        // RENT
        // =================================================

        @Size(
                max = 10000,
                message = "Mô tả nội thất không được vượt quá 10000 ký tự"
        )
        String interiorDescription,


        // =================================================
        // TIỆN ÍCH TRONG TÒA NHÀ
        //
        // Agent nhập text tự do.
        //
        // Ví dụ:
        //
        // Hồ bơi
        // Phòng gym
        // Bảo vệ 24/7
        // Thang máy
        //
        // Dùng cho cả SALE và RENT.
        // =================================================

        @Size(
                max = 10000,
                message = "Tiện ích trong tòa nhà không được vượt quá 10000 ký tự"
        )
        String buildingAmenitiesText,


        // =================================================
        // TIỆN ÍCH NGOẠI KHU
        //
        // Agent nhập text tự do.
        //
        // Ví dụ:
        //
        // Siêu thị
        // Trường học
        // Công viên
        // Bệnh viện
        //
        // Dùng cho cả SALE và RENT.
        // =================================================

        @Size(
                max = 10000,
                message = "Tiện ích ngoại khu không được vượt quá 10000 ký tự"
        )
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
        // Ví dụ:
        //
        // 1 -> Cọc 1 tháng
        // 2 -> Cọc 2 tháng
        // 3 -> Cọc 3 tháng
        // =================================================

        @Min(
                value = 1,
                message = "Số tháng cọc phải lớn hơn hoặc bằng 1"
        )
        Integer depositMonths,


        // =================================================
        // CHU KỲ THANH TOÁN
        //
        // Đơn vị: tháng.
        //
        // Ví dụ:
        //
        // 1 -> Thanh toán 1 tháng/lần
        // 2 -> Thanh toán 2 tháng/lần
        // 6 -> Thanh toán 6 tháng/lần
        // =================================================

        @Min(
                value = 1,
                message = "Chu kỳ thanh toán phải lớn hơn hoặc bằng 1 tháng"
        )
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
        // Phí dịch vụ: Đã bao gồm trong giá thuê
        // =================================================

        @Size(
                max = 10000,
                message = "Chi phí hàng tháng không được vượt quá 10000 ký tự"
        )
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
        //
        // PINK_BOOK_TRANSFER
        // -> Sang sổ hồng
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

        @Size(
                max = 10000,
                message = "Thông tin phí sang nhượng không được vượt quá 10000 ký tự"
        )
        String transferFeeDescription,


        // =================================================
        // PHÍ SANG NHƯỢNG - BÊN MUA
        //
        // Agent nhập nội dung bằng text.
        // =================================================

        @Size(
                max = 10000,
                message = "Phí sang nhượng bên mua không được vượt quá 10000 ký tự"
        )
        String transferFeeBuyerText,


        // =================================================
        // PHÍ SANG NHƯỢNG - BÊN BÁN
        //
        // Agent nhập nội dung bằng text.
        // =================================================

        @Size(
                max = 10000,
                message = "Phí sang nhượng bên bán không được vượt quá 10000 ký tự"
        )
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
        // PHÁP LÝ CŨ
        //
        // Giữ lại để không ảnh hưởng chức năng hiện tại.
        //
        // PINK_BOOK
        // SALE_CONTRACT
        // WAITING_BOOK
        // OTHER
        // =================================================

        LegalStatus legalStatus,


        // =================================================
        // TRẠNG THÁI BĐS
        //
        // Đây là trạng thái hệ thống của BĐS,
        // KHÔNG phải tình trạng đang ở / để trống.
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
        // Agent nhập nội dung bằng text tự do.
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

        @Size(
                max = 10000,
                message = "Tình trạng bất động sản không được vượt quá 10000 ký tự"
        )
        String propertyConditionText,


        // =================================================
        // MÔ TẢ
        // =================================================

        String description,


        // =================================================
        // BĐS NỔI BẬT
        // =================================================

        Boolean featured,


        // =================================================
        // TIỆN ÍCH CŨ
        //
        // Giữ nguyên hệ thống amenityIds hiện tại
        // để không phá dữ liệu/chức năng cũ.
        //
        // Ví dụ:
        //
        // [1, 2, 5, 8]
        // =================================================

        Set<Long> amenityIds

) {
}
