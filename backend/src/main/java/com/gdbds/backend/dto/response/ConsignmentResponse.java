package com.gdbds.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.enums.TransactionType;

public record ConsignmentResponse(

        Long id,

        String fullName,
        String phone,
        String email,

        TransactionType transactionType,

        Long propertyTypeId,
        String propertyTypeName,

        Long projectId,
        String projectName,

        String address,

        BigDecimal expectedPrice,
        BigDecimal area,
        Integer bedrooms,

        String description,

        ConsignmentStatus status,

        Long assignedAgentId,
        String assignedAgentName,

        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {
}