package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.PropertyStatus;

import jakarta.validation.constraints.NotNull;

public record PropertyStatusUpdateRequest(

        @NotNull(
                message = "Trạng thái BĐS không được để trống"
        )
        PropertyStatus status

) {
}