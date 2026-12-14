
package com.gdbds.backend.security;

import java.time.Instant;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import io.jsonwebtoken.Claims;

@Service
public class TokenRevocationService {

    private final JdbcTemplate jdbc;

    public TokenRevocationService(
            JdbcTemplate jdbc
    ) {

        this.jdbc = jdbc;
    }

    // =====================================================
    // CHECK REVOKED TOKEN
    // =====================================================

    public boolean isRevoked(
            String tokenId
    ) {

        Integer count =
                jdbc.queryForObject(
                        """
                        SELECT COUNT(*)
                        FROM revoked_tokens
                        WHERE token_id = ?
                        """,
                        Integer.class,
                        tokenId
                );

        return count != null && count > 0;
    }

    // =====================================================
    // REVOKE TOKEN
    // =====================================================

    @Transactional
    public void revoke(Claims claims) {

        // Xóa các token đã hết hạn
        jdbc.update(
                """
                DELETE FROM revoked_tokens
                WHERE expires_at <= ?
                """,
                Instant.now().toEpochMilli()
        );

        // Lưu token bị thu hồi
        jdbc.update(
                """
                INSERT INTO revoked_tokens
                    (token_id, expires_at)
                VALUES (?, ?)
                ON DUPLICATE KEY UPDATE
                    expires_at = GREATEST(expires_at, ?)
                """,
                claims.getId(),
                claims.getExpiration().getTime(),
                claims.getExpiration().getTime()
        );
    }
}
