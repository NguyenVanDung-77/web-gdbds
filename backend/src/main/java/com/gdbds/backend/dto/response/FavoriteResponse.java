package com.gdbds.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;

public record FavoriteResponse(

        Long favoriteId,

        Long propertyId,

        String code,

        String title,

        String slug,

        TransactionType transactionType,

        BigDecimal price,

        String currency,

        BigDecimal area,

        Integer bedrooms,

        Integer bathrooms,

        PropertyStatus status,

        Boolean featured,

        ProjectSummaryResponse project,

        PropertyTypeResponse propertyType,

        LocalDateTime favoritedAt

) {
}