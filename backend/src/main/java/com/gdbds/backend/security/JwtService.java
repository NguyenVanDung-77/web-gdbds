
package com.gdbds.backend.security;

import java.time.Instant;
import java.util.Date;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.gdbds.backend.entity.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private static final String ISSUER =
            "gdbds";

    private final SecretKey signingKey;

    private final long expirationMs;

    public JwtService(

            @Value("${app.jwt.secret}")
            String jwtSecret,

            @Value("${app.jwt.expiration-ms}")
            long expirationMs

    ) {

        byte[] keyBytes =
                Decoders.BASE64.decode(
                        jwtSecret
                );

        this.signingKey =
                Keys.hmacShaKeyFor(
                        keyBytes
                );

        // Không cho JWT tồn tại quá 15 phút
        if (
                expirationMs <= 0
                || expirationMs > 900_000L
        ) {

            throw new IllegalArgumentException(
                    "JWT expiration must be between 1 and 900000 ms"
            );
        }

        this.expirationMs = expirationMs;
    }

    // =====================================================
    // GENERATE JWT
    // =====================================================

    public String generateToken(
            User user
    ) {

        Instant now =
                Instant.now();

        Instant expiration =
                now.plusMillis(
                        expirationMs
                );

        return Jwts.builder()

                .issuer(ISSUER)

                // ID riêng biệt của mỗi token
                .id(
                        UUID.randomUUID().toString()
                )

                .subject(
                        user.getEmail()
                )

                .claim(
                        "userId",
                        user.getId()
                )

                .claim(
                        "role",
                        user.getRole().name()
                )

                // Security Stamp
                .claim(
                        "sv",
                        securityStamp(user)
                )

                .issuedAt(
                        Date.from(now)
                )

                .expiration(
                        Date.from(expiration)
                )

                .signWith(signingKey)

                .compact();
    }

    // =====================================================
    // EXTRACT EMAIL
    // =====================================================

    public String extractEmail(
            String token
    ) {

        return extractClaims(token)
                .getSubject();
    }

    // =====================================================
    // VERIFY AND EXTRACT JWT CLAIMS
    // =====================================================

    public Claims extractClaims(
            String token
    ) {

        Claims claims =
                Jwts.parser()

                        .verifyWith(signingKey)

                        .requireIssuer(ISSUER)

                        .build()

                        .parseSignedClaims(token)

                        .getPayload();

        if (
                claims.getId() == null

                || claims.getId().length() != 36

                || claims.getSubject() == null

                || claims.getSubject().isBlank()

                || claims.getExpiration() == null

                || claims.getIssuedAt() == null

                || !(claims.get("userId")
                        instanceof Number)

                || !(claims.get("sv")
                        instanceof String)

                || !(claims.get("role")
                        instanceof String)
        ) {

            throw new IllegalArgumentException(
                    "Invalid token claims"
            );
        }

        // Kiểm tra định dạng JWT ID
        UUID.fromString(
                claims.getId()
        );

        long lifetime =
                claims.getExpiration().getTime()
                - claims.getIssuedAt().getTime();

        if (
                lifetime <= 0
                || lifetime > expirationMs
        ) {

            throw new IllegalArgumentException(
                    "Invalid token lifetime"
            );
        }

        return claims;
    }

    // =====================================================
    // VALIDATE USER
    // =====================================================

    public boolean matchesUser(
            Claims claims,
            User user
    ) {

        Number tokenUserId =
                (Number) claims.get("userId");

        return user.getId().equals(
                        tokenUserId.longValue()
                )

                && user.getRole().name().equals(
                        claims.get("role")
                )

                && securityStamp(user).equals(
                        claims.get("sv")
                );
    }

    // =====================================================
    // SECURITY STAMP
    // =====================================================

    private String securityStamp(
            User user
    ) {

        return user.getSecurityStamp() == null

                ? ""

                : user.getSecurityStamp();
    }

    // =====================================================
    // EXPIRATION
    // =====================================================

    public long getExpirationMs() {

        return expirationMs;
    }
}
