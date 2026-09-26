package com.gdbds.backend.security;

import java.time.Instant;
import java.util.Date;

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

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.jwt.expiration-ms}")
    private long expirationMs;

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
                .issuedAt(
                        Date.from(now)
                )
                .expiration(
                        Date.from(expiration)
                )
                .signWith(
                        getSigningKey()
                )
                .compact();
    }

    public String extractEmail(
            String token
    ) {

        return extractClaims(token)
                .getSubject();
    }

    public Claims extractClaims(
            String token
    ) {

        return Jwts.parser()
                .verifyWith(
                        getSigningKey()
                )
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public long getExpirationMs() {
        return expirationMs;
    }

    private SecretKey getSigningKey() {

        byte[] keyBytes =
                Decoders.BASE64.decode(
                        jwtSecret
                );

        return Keys.hmacShaKeyFor(
                keyBytes
        );
    }
}