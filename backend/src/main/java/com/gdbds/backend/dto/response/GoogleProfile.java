
package com.gdbds.backend.dto.response;

public record GoogleProfile(

        String subject,

        String email,

        String fullName,

        String avatarUrl,

        boolean authoritativeEmail

) {
}
