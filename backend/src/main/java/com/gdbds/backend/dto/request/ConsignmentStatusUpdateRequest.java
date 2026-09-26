package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.ConsignmentStatus;

import jakarta.validation.constraints.NotNull;

public record ConsignmentStatusUpdateRequest(

        @NotNull(message = "Trạng thái không được để trống")
        ConsignmentStatus status

) {
}