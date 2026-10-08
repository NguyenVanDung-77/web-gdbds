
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
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record ConsignmentCreateRequest(

        // ==========================================
        // 1. HO VA TEN - BAT BUOC
        // ==========================================

        @NotBlank(
                message = "Vui lòng nhập họ và tên"
        )
        @Size(
                max = 150,
                message = "Họ và tên không được vượt quá 150 ký tự"
        )
        String fullName,


        // ==========================================
        // 2. SO DIEN THOAI - BAT BUOC
        // ==========================================

        @NotBlank(
                message = "Vui lòng nhập số điện thoại"
        )
        @Pattern(
                regexp = "^[0-9+()\\-\\s]{8,20}$",
                message = "Số điện thoại không hợp lệ"
        )
        String phone,


        // ==========================================
        // EMAIL - KHONG BAT BUOC
        // ==========================================

        @Email(
                message = "Email không hợp lệ"
        )
        @Size(
                max = 150
        )
        String email,


        // ==========================================
        // TIEU DE - KHONG BAT BUOC
        // BACKEND SE TU TAO NEU KHONG CO
        // ==========================================

        @Size(
                max = 255
        )
        String title,


        // ==========================================
        // LOAI GIAO DICH
        // SALE = BAN
        // RENT = CHO THUE
        // ==========================================

        @NotNull(
                message = "Vui lòng chọn nhu cầu bán hoặc cho thuê"
        )
        TransactionType transactionType,


        // ==========================================
        // 3. LOAI BAT DONG SAN - BAT BUOC
        // ==========================================

        @NotNull(
                message = "Vui lòng chọn loại bất động sản"
        )
        @Positive(
                message = "Loại bất động sản không hợp lệ"
        )
        Long propertyTypeId,


        // ==========================================
        // DU AN - KHONG BAT BUOC
        // ==========================================

        @Positive(
                message = "Dự án không hợp lệ"
        )
        Long projectId,


        // ==========================================
        // 4. DIA CHI - BAT BUOC
        // CHI CAN NHAP VAN BAN
        // ==========================================

        @NotBlank(
                message = "Vui lòng nhập địa chỉ bất động sản"
        )
        @Size(
                max = 500,
                message = "Địa chỉ không được vượt quá 500 ký tự"
        )
        String address,


        // ==========================================
        // TOA DO - KHONG BAT BUOC
        // ==========================================

        @DecimalMin(
                value = "-90.0",
                message = "Vĩ độ không hợp lệ"
        )
        @DecimalMax(
                value = "90.0",
                message = "Vĩ độ không hợp lệ"
        )
        BigDecimal latitude,

        @DecimalMin(
                value = "-180.0",
                message = "Kinh độ không hợp lệ"
        )
        @DecimalMax(
                value = "180.0",
                message = "Kinh độ không hợp lệ"
        )
        BigDecimal longitude,


        // ==========================================
        // 5. GIA MONG MUON - BAT BUOC
        // ==========================================

        @NotNull(
                message = "Vui lòng nhập giá mong muốn"
        )
        @DecimalMin(
                value = "0.01",
                message = "Giá mong muốn phải lớn hơn 0"
        )
        BigDecimal expectedPrice,


        // ==========================================
        // THUONG LUONG - KHONG BAT BUOC
        // ==========================================

        Boolean priceNegotiable,


        // ==========================================
        // DIEN TICH - KHONG BAT BUOC
        // ==========================================

        @DecimalMin(
                value = "0.01",
                message = "Diện tích phải lớn hơn 0"
        )
        BigDecimal area,


        // ==========================================
        // PHONG NGU - KHONG BAT BUOC
        // ==========================================

        @Min(
                value = 0,
                message = "Số phòng ngủ không hợp lệ"
        )
        Integer bedrooms,


        // ==========================================
        // PHONG TAM - KHONG BAT BUOC
        // ==========================================

        @Min(
                value = 0,
                message = "Số phòng tắm không hợp lệ"
        )
        Integer bathrooms,


        // ==========================================
        // SO TANG - KHONG BAT BUOC
        // ==========================================

        @Min(
                value = 0,
                message = "Số tầng không hợp lệ"
        )
        Integer floor,


        // ==========================================
        // HUONG BAT DONG SAN - KHONG BAT BUOC
        // ==========================================

        Direction direction,


        // ==========================================
        // HUONG BAN CONG - KHONG BAT BUOC
        // ==========================================

        Direction balconyDirection,


        // ==========================================
        // NOI THAT - KHONG BAT BUOC
        // ==========================================

        FurnitureStatus furnitureStatus,


        // ==========================================
        // PHAP LY - KHONG BAT BUOC
        // ==========================================

        LegalStatus legalStatus,


        // ==========================================
        // TRANG THAI BDS - KHONG BAT BUOC
        // ==========================================

        PropertyStatus propertyStatus,


        // ==========================================
        // VIEW BAT DONG SAN - KHONG BAT BUOC
        // ==========================================

        @Size(
                max = 150,
                message = "Thông tin view quá dài"
        )
        String propertyView,


        // ==========================================
        // 6. MO TA THEM - KHONG BAT BUOC
        // ==========================================

        @Size(
                max = 3000,
                message = "Mô tả không được vượt quá 3000 ký tự"
        )
        String description,


        // ==========================================
        // TIEN ICH - KHONG BAT BUOC
        // ==========================================

        @Size(
                max = 50,
                message = "Số lượng tiện ích không hợp lệ"
        )
        List<
                @NotNull
                @Positive
                Long
        > amenityIds

) {
}
