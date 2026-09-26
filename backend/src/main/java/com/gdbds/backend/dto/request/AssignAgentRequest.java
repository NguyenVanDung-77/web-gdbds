package com.gdbds.backend.dto.request;

import jakarta.validation.constraints.NotNull;

public record AssignAgentRequest(

        @NotNull(message = "Agent ID không được để trống")
        Long agentId

) {
}