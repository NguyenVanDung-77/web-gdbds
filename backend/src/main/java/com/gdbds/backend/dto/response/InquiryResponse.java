package com.gdbds.backend.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.gdbds.backend.enums.InquiryStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;


public record InquiryResponse(

        // =================================================
        // INQUIRY
        // =================================================

        Long id,


        // =================================================
        // PROPERTY
        // =================================================

        Long propertyId,

        String propertyCode,

        String propertyTitle,

        String propertySlug,

        String propertyAddress,

        TransactionType transactionType,

        BigDecimal propertyPrice,

        String propertyCurrency,

        PropertyStatus propertyStatus,


        // =================================================
        // USER ACCOUNT
        //
        // Có thể null nếu Inquiry được gửi mà không gắn
        // với tài khoản đăng nhập.
        // =================================================

        Long userId,


        // =================================================
        // CUSTOMER INFORMATION
        // =================================================

        String fullName,

        String phone,

        String email,

        String message,


        // =================================================
        // INQUIRY WORKFLOW
        //
        // NEW
        // CONTACTED
        // APPOINTMENT
        // CLOSED
        // CANCELLED
        // =================================================

        InquiryStatus status,


        // =================================================
        // ASSIGNED AGENT
        // =================================================

        Long assignedAgentId,

        String assignedAgentName,


        // =================================================
        // WORKFLOW TIME
        // =================================================

        LocalDateTime claimedAt,

        LocalDateTime completedAt,


        // =================================================
        // SYSTEM TIME
        // =================================================

        LocalDateTime createdAt,

        LocalDateTime updatedAt

) {
}