
package com.gdbds.backend.service;

import java.net.URI;
import java.util.Collections;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.gdbds.backend.dto.response.GoogleProfile;
import com.gdbds.backend.exception.BadRequestException;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;

@Service
public class GoogleTokenService {

    private static final int MAX_CREDENTIAL_LENGTH = 8192;

    private final GoogleIdTokenVerifier verifier;

    public GoogleTokenService(

            @Value("${app.google.client-id:}")
            String clientId

    ) {

        if (
                clientId == null
                || clientId.isBlank()
        ) {

            this.verifier = null;

        } else {

            this.verifier =
                    new GoogleIdTokenVerifier.Builder(

                            new NetHttpTransport(),

                            GsonFactory.getDefaultInstance()

                    )

                            .setAudience(
                                    Collections.singletonList(
                                            clientId.trim()
                                    )
                            )

                            .build();
        }
    }

    // =====================================================
    // VERIFY GOOGLE ID TOKEN
    // =====================================================

    public GoogleProfile verify(
            String credential
    ) {

        if (verifier == null) {

            throw new BadRequestException(
                    "Google Login chưa được cấu hình trên hệ thống"
            );
        }

        if (
                credential == null

                || credential.isBlank()

                || credential.length()
                        > MAX_CREDENTIAL_LENGTH
        ) {

            throw new BadRequestException(
                    "Google credential không hợp lệ"
            );
        }

        try {

            // Xác minh chữ ký, audience, issuer
            // và thời hạn của Google ID Token

            GoogleIdToken idToken =
                    verifier.verify(
                            credential
                    );

            if (idToken == null) {

                throw new BadRequestException(
                        "Google credential không hợp lệ hoặc đã hết hạn"
                );
            }

            GoogleIdToken.Payload payload =
                    idToken.getPayload();

            // =================================================
            // GOOGLE SUBJECT
            // =================================================

            String subject =
                    payload.getSubject();

            if (
                    subject == null

                    || subject.isBlank()

                    || subject.length() > 255
            ) {

                throw new BadRequestException(
                        "Google Subject không hợp lệ"
                );
            }

            // =================================================
            // EMAIL
            // =================================================

            String email =
                    payload.getEmail();

            if (
                    email == null

                    || email.isBlank()

                    || email.length() > 150
            ) {

                throw new BadRequestException(
                        "Email Google không hợp lệ"
                );
            }

            email = email.trim()
                    .toLowerCase(Locale.ROOT);

            // =================================================
            // VERIFIED EMAIL
            // =================================================

            if (
                    !Boolean.TRUE.equals(
                            payload.getEmailVerified()
                    )
            ) {

                throw new BadRequestException(
                        "Email Google chưa được xác minh"
                );
            }

            // Google có thẩm quyền xác nhận email
            // đối với Gmail hoặc Google Workspace.

            String hostedDomain =
                    payload.getHostedDomain();

            boolean authoritativeEmail =

                    email.endsWith("@gmail.com")

                    || (
                            hostedDomain != null

                            && !hostedDomain.isBlank()
                    );

            // =================================================
            // USER PROFILE
            // =================================================

            String fullName =
                    readString(
                            payload.get("name")
                    );

            if (
                    fullName == null

                    || fullName.length() > 150
            ) {

                fullName = email;
            }

            String avatarUrl =
                    sanitizeAvatarUrl(
                            readString(
                                    payload.get("picture")
                            )
                    );

            return new GoogleProfile(

                    subject,

                    email,

                    fullName,

                    avatarUrl,

                    authoritativeEmail
            );

        } catch (BadRequestException exception) {

            throw exception;

        } catch (Exception exception) {

            // Không trả lỗi nội bộ hoặc credential
            // ra bên ngoài.

            throw new BadRequestException(
                    "Không thể xác minh tài khoản Google"
            );
        }
    }

    // =====================================================
    // SAFE STRING
    // =====================================================

    private String readString(Object value) {

        if (!(value instanceof String text)) {

            return null;
        }

        String result = text.trim();

        return result.isEmpty()
                ? null
                : result;
    }

    // =====================================================
    // SAFE AVATAR URL
    // =====================================================

    private String sanitizeAvatarUrl(
            String value
    ) {

        if (
                value == null

                || value.isBlank()

                || value.length() > 500
        ) {

            return null;
        }

        try {

            URI uri = URI.create(value);

            if (
                    !"https".equalsIgnoreCase(
                            uri.getScheme()
                    )

                    || uri.getHost() == null

                    || uri.getUserInfo() != null
            ) {

                return null;
            }

            return uri.toString();

        } catch (IllegalArgumentException exception) {

            return null;
        }
    }
}
