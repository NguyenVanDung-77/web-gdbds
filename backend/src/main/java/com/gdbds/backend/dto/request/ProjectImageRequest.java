package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.ProjectImageType;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectImageRequest(

        // =====================================================
        // URL ẢNH
        //
        // Có thể là:
        //
        // /uploads/...
        //
        // hoặc:
        //
        // https://res.cloudinary.com/...
        // =====================================================

        @NotBlank(
                message = "URL ảnh không được để trống"
        )
        @Size(
                max = 1000,
                message = "URL ảnh không được vượt quá 1000 ký tự"
        )
        String imageUrl,


        // =====================================================
        // LOẠI ẢNH
        //
        // COVER
        // OVERVIEW
        // FLOOR_PLAN
        // GALLERY
        // =====================================================

        @NotNull(
                message = "Loại ảnh không được để trống"
        )
        ProjectImageType imageType,


        // =====================================================
        // MÔ TẢ ẢNH
        // =====================================================

        @Size(
                max = 255,
                message = "Alt text không được vượt quá 255 ký tự"
        )
        String altText,


        // =====================================================
        // THỨ TỰ HIỂN THỊ
        // =====================================================

        @Min(
                value = 0,
                message = "Thứ tự ảnh không được âm"
        )
        Integer sortOrder,


        // =====================================================
        // ẢNH CHÍNH
        // =====================================================

        Boolean primary

) {
}