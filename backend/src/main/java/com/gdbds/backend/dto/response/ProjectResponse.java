package com.gdbds.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.gdbds.backend.enums.RecordStatus;

public record ProjectResponse(

        Long id,

        String name,

        String slug,

        String projectCode,

        String address,

        String developer,

        BigDecimal latitude,

        BigDecimal longitude,

        String description,

        String legalInfo,

        Integer handoverYear,

        RecordStatus status,

        List<AmenityResponse> amenities,

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}