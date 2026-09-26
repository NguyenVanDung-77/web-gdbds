package com.gdbds.backend.dto.request;

import com.gdbds.backend.enums.Role;

import jakarta.validation.constraints.NotNull;

public record UserRoleUpdateRequest(

        @NotNull(message = "Role không được để trống")
        Role role

) {
}