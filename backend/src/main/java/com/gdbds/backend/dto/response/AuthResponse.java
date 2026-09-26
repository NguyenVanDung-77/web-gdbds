package com.gdbds.backend.dto.response;

public record AuthResponse(

        String accessToken,
        String tokenType,
        long expiresIn,
        UserResponse user

) {
}