
package com.gdbds.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record GoogleLoginRequest(

        @NotBlank(
                message = "Google credential không được để trống"
        )

        @Size(
                max = 8192,
                message = "Google credential không hợp lệ"
        )

        String credential

) {
}
