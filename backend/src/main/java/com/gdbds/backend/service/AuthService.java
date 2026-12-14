
package com.gdbds.backend.service;

import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.GoogleLoginRequest;
import com.gdbds.backend.dto.request.LoginRequest;
import com.gdbds.backend.dto.request.RegisterRequest;

import com.gdbds.backend.dto.response.AuthResponse;
import com.gdbds.backend.dto.response.GoogleProfile;
import com.gdbds.backend.dto.response.UserResponse;

import com.gdbds.backend.entity.User;

import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;

import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.UnauthorizedException;

import com.gdbds.backend.repository.UserRepository;

import com.gdbds.backend.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    private final GoogleTokenService googleTokenService;

    public AuthService(

            UserRepository userRepository,

            PasswordEncoder passwordEncoder,

            JwtService jwtService,

            GoogleTokenService googleTokenService

    ) {

        this.userRepository =
                userRepository;

        this.passwordEncoder =
                passwordEncoder;

        this.jwtService =
                jwtService;

        this.googleTokenService =
                googleTokenService;
    }

    // =====================================================
    // REGISTER LOCAL
    // =====================================================

    @Transactional
    public UserResponse register(
            RegisterRequest request
    ) {

        String email =
                normalizeEmail(
                        request.email()
                );

        if (
                userRepository
                        .existsByEmailIgnoreCase(
                                email
                        )
        ) {

            throw new DuplicateResourceException(
                    "Email đã được sử dụng"
            );
        }

        User user = new User();

        user.setFullName(
                request.fullName().trim()
        );

        user.setEmail(email);

        user.setPhone(
                trimToNull(
                        request.phone()
                )
        );

        user.setPasswordHash(
                passwordEncoder.encode(
                        request.password()
                )
        );

        user.setGoogleSubject(null);

        user.setEmailVerified(false);

        // Public register luôn là USER.

        user.setRole(Role.USER);

        user.setStatus(UserStatus.ACTIVE);

        User savedUser =
                userRepository.save(user);

        return toResponse(savedUser);
    }

    // =====================================================
    // LOGIN EMAIL + PASSWORD
    // =====================================================

    @Transactional(readOnly = true)
    public AuthResponse login(
            LoginRequest request
    ) {

        String email =
                normalizeEmail(
                        request.email()
                );

        User user =
                userRepository
                        .findByEmailIgnoreCase(email)

                        .orElseThrow(
                                () ->
                                        new UnauthorizedException(
                                                "Email hoặc mật khẩu không chính xác"
                                        )
                        );

        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new UnauthorizedException(
                    "Tài khoản hiện không hoạt động"
            );
        }

        if (
                user.getPasswordHash() == null

                || user.getPasswordHash().isBlank()
        ) {

            throw new UnauthorizedException(
                    "Tài khoản này đăng nhập bằng Google. "
                    + "Vui lòng chọn Tiếp tục với Google."
            );
        }

        if (
                !passwordEncoder.matches(

                        request.password(),

                        user.getPasswordHash()
                )
        ) {

            throw new UnauthorizedException(
                    "Email hoặc mật khẩu không chính xác"
            );
        }

        return buildAuthResponse(user);
    }

    // =====================================================
    // SECURE GOOGLE LOGIN
    // =====================================================

    @Transactional
    public AuthResponse googleLogin(
            GoogleLoginRequest request
    ) {

        // =================================================
        // 1. VERIFY GOOGLE TOKEN
        // =================================================

        GoogleProfile google =
                googleTokenService.verify(
                        request.credential()
                );

        String googleEmail =
                normalizeEmail(
                        google.email()
                );

        // =================================================
        // 2. FIND USER BY GOOGLE SUBJECT
        // =================================================

        User user =
                userRepository

                        .findByGoogleSubject(
                                google.subject()
                        )

                        .orElse(null);

        // =================================================
        // 3. EXISTING GOOGLE ACCOUNT
        // =================================================

        if (user != null) {

            ensureActive(user);

            // Không tự động đổi email khi Google
            // trả về email khác email trong hệ thống.

            if (
                    !googleEmail.equalsIgnoreCase(
                            user.getEmail()
                    )
            ) {

                throw new UnauthorizedException(
                        "Thông tin tài khoản Google đã thay đổi. "
                        + "Vui lòng liên hệ bộ phận hỗ trợ."
                );
            }

            return buildAuthResponse(user);
        }

        // =================================================
        // 4. PREVENT AUTOMATIC ACCOUNT LINKING
        // =================================================

        if (
                userRepository
                        .existsByEmailIgnoreCase(
                                googleEmail
                        )
        ) {

            // Tuyệt đối không tự động liên kết
            // Google Subject vào tài khoản cũ.

            throw new UnauthorizedException(

                    "Không thể đăng nhập bằng Google với tài khoản này. "
                    + "Vui lòng sử dụng phương thức đăng nhập ban đầu."
            );
        }

        // =================================================
        // 5. VERIFY EMAIL OWNERSHIP
        // =================================================

        if (!google.authoritativeEmail()) {

            throw new UnauthorizedException(

                    "Không thể xác nhận quyền sở hữu email này. "
                    + "Vui lòng sử dụng tài khoản Gmail, "
                    + "Google Workspace hoặc đăng ký thông thường."
            );
        }

        // =================================================
        // 6. CREATE NEW GOOGLE USER
        // =================================================

        User newUser = new User();

        String googleName =
                trimToNull(
                        google.fullName()
                );

        newUser.setFullName(

                googleName != null

                        ? googleName

                        : googleEmail
        );

        newUser.setEmail(googleEmail);

        newUser.setPhone(null);

        newUser.setPasswordHash(null);

        newUser.setGoogleSubject(
                google.subject()
        );

        newUser.setEmailVerified(true);

        newUser.setAvatarUrl(
                trimToNull(
                        google.avatarUrl()
                )
        );

        // Không nhận role từ Google hoặc Frontend.
        // Google Login lần đầu luôn tạo USER.

        newUser.setRole(Role.USER);

        newUser.setStatus(UserStatus.ACTIVE);

        User savedUser =
                userRepository.save(newUser);

        return buildAuthResponse(savedUser);
    }

    // =====================================================
    // CHECK ACCOUNT STATUS
    // =====================================================

    private void ensureActive(User user) {

        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new UnauthorizedException(
                    "Tài khoản hiện không hoạt động"
            );
        }
    }

    // =====================================================
    // BUILD AUTH RESPONSE
    // =====================================================

    private AuthResponse buildAuthResponse(
            User user
    ) {

        String token =
                jwtService.generateToken(user);

        return new AuthResponse(

                token,

                "Bearer",

                jwtService.getExpirationMs(),

                toResponse(user)
        );
    }

    // =====================================================
    // USER RESPONSE
    // =====================================================

    public UserResponse toResponse(
            User user
    ) {

        return new UserResponse(

                user.getId(),

                user.getFullName(),

                user.getEmail(),

                user.getPhone(),

                user.getAvatarUrl(),

                user.getRole(),

                user.getStatus(),

                user.getCreatedAt(),

                user.getUpdatedAt()
        );
    }

    // =====================================================
    // NORMALIZE EMAIL
    // =====================================================

    private String normalizeEmail(
            String email
    ) {

        if (
                email == null

                || email.isBlank()
        ) {

            throw new BadRequestException(
                    "Email không được để trống"
            );
        }

        String normalized =
                email.trim()
                        .toLowerCase(Locale.ROOT);

        if (normalized.length() > 150) {

            throw new BadRequestException(
                    "Email không hợp lệ"
            );
        }

        return normalized;
    }

    // =====================================================
    // TRIM TO NULL
    // =====================================================

    private String trimToNull(
            String value
    ) {

        if (value == null) {

            return null;
        }

        String trimmed = value.trim();

        return trimmed.isEmpty()

                ? null

                : trimmed;
    }
}
