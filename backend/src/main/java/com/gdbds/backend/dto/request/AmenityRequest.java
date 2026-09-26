package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.RecordStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AmenityRequest(

        @NotBlank(message = "Tên tiện ích không được để trống")
        @Size(max = 100, message = "Tên không được vượt quá 100 ký tự")
        String name,

        @NotBlank(message = "Slug không được để trống")
        @Size(max = 100, message = "Slug không được vượt quá 100 ký tự")
        String slug,

        @Size(max = 255, message = "Icon không được vượt quá 255 ký tự")
        String icon,

        RecordStatus status
) {
}