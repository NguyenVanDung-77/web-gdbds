package com.gdbds.backend.dto.response;

import java.time.LocalDateTime;

public record ImageResponse(

        Long id,

        String imageUrl,

        String altText,

        Integer sortOrder,

        Boolean primary,

        LocalDateTime createdAt

) {
}