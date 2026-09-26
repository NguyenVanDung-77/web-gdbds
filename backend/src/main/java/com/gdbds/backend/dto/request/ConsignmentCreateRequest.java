package com.gdbds.backend.dto.request;

import java.math.BigDecimal;
import java.util.List;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;


public record ConsignmentCreateRequest(

        // =================================================
        // NGƯỜI KÝ GỬI
        // =================================================

        @NotBlank(
                message = "Họ tên không được để trống"
        )
        @Size(
                max = 150,
                message = "Họ tên không được vượt quá 150 ký tự"
        )
        String fullName,


        @NotBlank(
                message = "Số điện thoại không được để trống"
        )
        @Pattern(
                regexp = "^[0-9+()\\-\\s]{8,20}$",
                message = "Số điện thoại không hợp lệ"
        )
        String phone,


        @Email(
                message = "Email không hợp lệ"
        )
        @Size(
                max = 150,
                message = "Email không được vượt quá 150 ký tự"
        )
        String email,


        // =================================================
        // TIÊU ĐỀ BẤT ĐỘNG SẢN
        // =================================================

        @NotBlank(
                message = "Tiêu đề bất động sản không được để trống"
        )
        @Size(
                max = 255,
                message = "Tiêu đề không được vượt quá 255 ký tự"
        )
        String title,


        // =================================================
        // GIAO DỊCH
        // =================================================

        @NotNull(
                message = "Loại giao dịch không được để trống"
        )
        TransactionType transactionType,


        // =================================================
        // LOẠI BẤT ĐỘNG SẢN
        // =================================================

        @NotNull(
                message = "Vui lòng chọn loại bất động sản"
        )
        @Positive(
                message = "Loại bất động sản không hợp lệ"
        )
        Long propertyTypeId,


        // =================================================
        // DỰ ÁN
        //
        // Không bắt buộc vì nhà riêng / đất riêng
        // có thể không thuộc dự án.
        // =================================================

        @Positive(
                message = "Dự án không hợp lệ"
        )
        Long projectId,


        // =================================================
        // ĐỊA CHỈ
        // =================================================

        @NotBlank(
                message = "Địa chỉ bất động sản không được để trống"
        )
        @Size(
                max = 500,
                message = "Địa chỉ không được vượt quá 500 ký tự"
        )
        String address,


        // =================================================
        // VỊ TRÍ
        //
        // USER mở Google Maps, lấy tọa độ rồi nhập
        // Latitude + Longitude vào form.
        //
        // Không cần Google Maps API key để lưu tọa độ.
        // =================================================

        @NotNull(
                message = "Vui lòng nhập vĩ độ của bất động sản"
        )
        @DecimalMin(
                value = "-90.0",
                message = "Vĩ độ không hợp lệ"
        )
        @DecimalMax(
                value = "90.0",
                message = "Vĩ độ không hợp lệ"
        )
        BigDecimal latitude,


        @NotNull(
                message = "Vui lòng nhập kinh độ của bất động sản"
        )
        @DecimalMin(
                value = "-180.0",
                message = "Kinh độ không hợp lệ"
        )
        @DecimalMax(
                value = "180.0",
                message = "Kinh độ không hợp lệ"
        )
        BigDecimal longitude,


        // =================================================
        // GIÁ
        // =================================================

        @NotNull(
                message = "Giá bất động sản không được để trống"
        )
        @DecimalMin(
                value = "0.01",
                message = "Giá bất động sản phải lớn hơn 0"
        )
        BigDecimal expectedPrice,


        // =================================================
        // CÓ THƯƠNG LƯỢNG HAY KHÔNG
        // =================================================

        @NotNull(
                message = "Vui lòng chọn khả năng thương lượng giá"
        )
        Boolean priceNegotiable,


        // =================================================
        // DIỆN TÍCH
        // =================================================

        @NotNull(
                message = "Diện tích không được để trống"
        )
        @DecimalMin(
                value = "0.01",
                message = "Diện tích phải lớn hơn 0"
        )
        BigDecimal area,


        // =================================================
        // PHÒNG NGỦ
        // =================================================

        @NotNull(
                message = "Số phòng ngủ không được để trống"
        )
        @Min(
                value = 0,
                message = "Số phòng ngủ không được âm"
        )
        Integer bedrooms,


        // =================================================
        // PHÒNG TẮM
        // =================================================

        @NotNull(
                message = "Số phòng tắm không được để trống"
        )
        @Min(
                value = 0,
                message = "Số phòng tắm không được âm"
        )
        Integer bathrooms,


        // =================================================
        // TẦNG
        // =================================================

        @NotNull(
                message = "Tầng không được để trống"
        )
        @Min(
                value = 0,
                message = "Tầng không được âm"
        )
        Integer floor,


        // =================================================
        // HƯỚNG
        // =================================================

        @NotNull(
                message = "Vui lòng chọn hướng bất động sản"
        )
        Direction direction,


        // =================================================
        // HƯỚNG BAN CÔNG
        // =================================================

        @NotNull(
                message = "Vui lòng chọn hướng ban công"
        )
        Direction balconyDirection,


        // =================================================
        // NỘI THẤT
        // =================================================

        @NotNull(
                message = "Vui lòng chọn tình trạng nội thất"
        )
        FurnitureStatus furnitureStatus,


        // =================================================
        // PHÁP LÝ
        // =================================================

        @NotNull(
                message = "Vui lòng chọn tình trạng pháp lý"
        )
        LegalStatus legalStatus,


        // =================================================
        // TRẠNG THÁI BẤT ĐỘNG SẢN
        //
        // KHÁC ConsignmentStatus.
        //
        // Ví dụ:
        // AVAILABLE
        // RESERVED
        // SOLD
        // RENTED
        // HIDDEN
        // =================================================

        @NotNull(
                message = "Vui lòng chọn trạng thái bất động sản"
        )
        PropertyStatus propertyStatus,


        // =================================================
        // VIEW
        // =================================================

        @NotBlank(
                message = "View bất động sản không được để trống"
        )
        @Size(
                max = 150,
                message = "View bất động sản không được vượt quá 150 ký tự"
        )
        String propertyView,


        // =================================================
        // MÔ TẢ
        // =================================================

        @NotBlank(
                message = "Mô tả bất động sản không được để trống"
        )
        @Size(
                max = 3000,
                message = "Mô tả không được vượt quá 3000 ký tự"
        )
        String description,


        // =================================================
        // TIỆN ÍCH
        //
        // USER bắt buộc chọn ít nhất 1 tiện ích.
        // =================================================

        @NotEmpty(
                message = "Vui lòng chọn ít nhất 1 tiện ích"
        )
        @Size(
                max = 50,
                message = "Số lượng tiện ích không hợp lệ"
        )
        List<
                @NotNull(
                        message = "Tiện ích không hợp lệ"
                )
                @Positive(
                        message = "Tiện ích không hợp lệ"
                )
                Long
        > amenityIds

) {
}