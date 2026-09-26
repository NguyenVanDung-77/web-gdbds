package com.gdbds.backend.dto.response;

import com.gdbds.backend.enums.ConsignmentStatus;

public record ConsignmentSubmitResponse(

        Long id,

        ConsignmentStatus status,

        String message
) {
}