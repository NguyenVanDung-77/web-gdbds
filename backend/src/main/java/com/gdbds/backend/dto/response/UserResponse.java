package com.gdbds.backend.dto.response;

import java.time.LocalDateTime;

import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;

public record UserResponse(

        Long id,
        String fullName,
        String email,
        String phone,
        String avatarUrl,
        Role role,
        UserStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {
}