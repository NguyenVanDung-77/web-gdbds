package com.gdbds.backend.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ImageRequest(

        @NotBlank(
                message = "URL ảnh không được để trống"
        )
        @Size(
                max = 1000,
                message = "URL ảnh không được vượt quá 1000 ký tự"
        )
        @Pattern(
                regexp = "^https?://.+",
                message = "URL ảnh phải bắt đầu bằng http:// hoặc https://"
        )
        String imageUrl,

        @Size(
                max = 255,
                message = "Alt text không được vượt quá 255 ký tự"
        )
        String altText,

        @Min(
                value = 0,
                message = "Thứ tự ảnh không được âm"
        )
        Integer sortOrder,

        Boolean primary

) {
}