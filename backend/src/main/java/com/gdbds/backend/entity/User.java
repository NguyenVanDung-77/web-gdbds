
package com.gdbds.backend.entity;

import java.time.LocalDateTime;
import java.util.Objects;
import java.util.UUID;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.DynamicUpdate;

import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "users",
        indexes = {
                @Index(
                        name = "idx_users_email",
                        columnList = "email"
                ),
                @Index(
                        name = "idx_users_phone",
                        columnList = "phone"
                ),
                @Index(
                        name = "idx_users_role",
                        columnList = "role"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@DynamicUpdate
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            name = "full_name",
            nullable = false,
            length = 150
    )
    private String fullName;

    @Column(
            nullable = false,
            unique = true,
            length = 150
    )
    private String email;

    @Column(length = 20)
    private String phone;

    @Column(
            name = "password_hash",
            length = 255
    )
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private Role role = Role.USER;

    @Column(
            name = "avatar_url",
            length = 500
    )
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private UserStatus status = UserStatus.ACTIVE;

    @CreationTimestamp
    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(
            name = "google_subject",
            unique = true,
            length = 255
    )
    private String googleSubject;

    @Column(
            name = "email_verified",
            nullable = false
    )
    private Boolean emailVerified = false;

    // =====================================================
    // SECURITY STAMP
    // =====================================================

    @Setter(AccessLevel.NONE)
    @Column(
            name = "security_stamp",
            length = 36
    )
    private String securityStamp =
            UUID.randomUUID().toString();

    // =====================================================
    // INVALIDATE OLD TOKENS
    // =====================================================

    public void invalidateTokens() {

        this.securityStamp =
                UUID.randomUUID().toString();
    }

    // =====================================================
    // PASSWORD PROTECTION
    // =====================================================

    public void setPasswordHash(
            String passwordHash
    ) {

        if (!Objects.equals(
                this.passwordHash,
                passwordHash
        )) {

            this.passwordHash = passwordHash;

            invalidateTokens();
        }
    }

    // =====================================================
    // ROLE PROTECTION
    // =====================================================

    public void setRole(Role role) {

        if (this.role != role) {

            this.role = role;

            invalidateTokens();
        }
    }

    // =====================================================
    // ACCOUNT STATUS PROTECTION
    // =====================================================

    public void setStatus(UserStatus status) {

        if (this.status != status) {

            this.status = status;

            invalidateTokens();
        }
    }

    // =====================================================
    // EMAIL PROTECTION
    // =====================================================

    public void setEmail(String email) {

        if (!Objects.equals(this.email, email)) {

            this.email = email;

            invalidateTokens();
        }
    }

    // =====================================================
    // GOOGLE ACCOUNT PROTECTION
    // =====================================================

    public void setGoogleSubject(
            String googleSubject
    ) {

        if (!Objects.equals(
                this.googleSubject,
                googleSubject
        )) {

            this.googleSubject = googleSubject;

            invalidateTokens();
        }
    }
}
