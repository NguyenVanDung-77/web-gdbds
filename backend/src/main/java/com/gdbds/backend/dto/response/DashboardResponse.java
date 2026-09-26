package com.gdbds.backend.dto.response;

public record DashboardResponse(

        long totalProperties,

        long saleProperties,

        long rentProperties,

        long availableProperties,

        long reservedProperties,

        long soldProperties,

        long rentedProperties,

        long hiddenProperties,

        long verifiedProperties,

        long unverifiedProperties,

        long totalProjects,

        long activeProjects,

        long totalUsers,

        long activeUsers,

        long totalAgents,

        long totalInquiries,

        long newInquiries,

        long totalConsignments,

        long newConsignments,

        long verifiedConsignments,

        long totalFavorites

) {
}