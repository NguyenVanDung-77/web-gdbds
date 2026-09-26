package com.gdbds.backend.dto.response;

import com.gdbds.backend.enums.RecordStatus;

public record PropertyTypeResponse(
        Long id,
        String name,
        String slug,
        RecordStatus status
) {
}