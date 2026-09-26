package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.UserStatus;

import jakarta.validation.constraints.NotNull;

public record UserStatusUpdateRequest(

        @NotNull(message = "Trạng thái không được để trống")
        UserStatus status

) {
}