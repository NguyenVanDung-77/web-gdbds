package com.gdbds.backend.dto.response;

import java.time.LocalDateTime;

import com.gdbds.backend.enums.PropertyStatus;

public record PropertyModerationResponse(

        Long id,

        String code,

        String title,

        PropertyStatus status,

        Boolean verified,

        LocalDateTime verifiedAt,

        Long verifiedById,

        String verifiedByName

) {
}