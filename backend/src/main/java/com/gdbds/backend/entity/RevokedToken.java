
package com.gdbds.backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(
        name = "revoked_tokens",
        indexes = {
                @Index(
                        name = "idx_revoked_tokens_expires",
                        columnList = "expires_at"
                )
        }
)
public class RevokedToken {

    @Id
    @Column(
            name = "token_id",
            length = 36,
            nullable = false
    )
    private String tokenId;

    @Column(
            name = "expires_at",
            nullable = false
    )
    private long expiresAt;

    protected RevokedToken() {
    }
}
