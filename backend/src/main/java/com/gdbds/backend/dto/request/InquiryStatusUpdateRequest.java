package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.InquiryStatus;

import jakarta.validation.constraints.NotNull;

public record InquiryStatusUpdateRequest(

        @NotNull(message = "Trạng thái không được để trống")
        InquiryStatus status

) {
}