package com.gdbds.backend.dto.response;

public record FavoriteStatusResponse(

        Long propertyId,
        boolean favorited

) {
}