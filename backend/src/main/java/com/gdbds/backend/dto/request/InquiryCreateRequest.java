package com.gdbds.backend.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;


public record InquiryCreateRequest(

        // =================================================
        // PROPERTY
        //
        // Bất động sản mà khách hàng muốn được tư vấn.
        // =================================================

        @NotNull(
                message = "Vui lòng chọn bất động sản cần tư vấn"
        )
        @Positive(
                message = "Bất động sản không hợp lệ"
        )
        Long propertyId,


        // =================================================
        // FULL NAME
        // =================================================

        @NotBlank(
                message = "Họ tên không được để trống"
        )
        @Size(
                max = 150,
                message = "Họ tên không được vượt quá 150 ký tự"
        )
        String fullName,


        // =================================================
        // PHONE
        // =================================================

        @NotBlank(
                message = "Số điện thoại không được để trống"
        )
        @Pattern(
                regexp = "^[0-9+()\\-\\s]{8,20}$",
                message = "Số điện thoại không hợp lệ"
        )
        String phone,


        // =================================================
        // EMAIL
        //
        // Có thể để trống.
        // Nếu có nhập thì phải đúng định dạng email.
        // =================================================

        @Email(
                message = "Email không hợp lệ"
        )
        @Size(
                max = 150,
                message = "Email không được vượt quá 150 ký tự"
        )
        String email,


        // =================================================
        // MESSAGE
        //
        // Lời nhắn của khách hàng cho Agent.
        // Có thể để trống.
        // =================================================

        @Size(
                max = 2000,
                message = "Lời nhắn không được vượt quá 2000 ký tự"
        )
        String message

) {
}