package com.gdbds.backend.dto.response;

public record ProjectSummaryResponse(

        Long id,
        String name,
        String slug,
        String projectCode,
        String address

) {
}