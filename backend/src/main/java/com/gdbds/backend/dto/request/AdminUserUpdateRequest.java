package com.gdbds.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AdminUserUpdateRequest(

        @NotBlank(message = "Họ tên không được để trống")
        @Size(max = 150)
        String fullName,

        @Pattern(
                regexp = "^[0-9+()\\-\\s]{8,20}$",
                message = "Số điện thoại không hợp lệ"
        )
        String phone,

        @Size(max = 500)
        String avatarUrl

) {
}