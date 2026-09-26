package com.gdbds.backend.dto.response;

import com.gdbds.backend.enums.RecordStatus;

public record AmenityResponse(
        Long id,
        String name,
        String slug,
        String icon,
        RecordStatus status
) {
}