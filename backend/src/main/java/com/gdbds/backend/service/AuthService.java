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

    private final UserRepository
            userRepository;

    private final PasswordEncoder
            passwordEncoder;

    private final JwtService
            jwtService;

    private final GoogleTokenService
            googleTokenService;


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


        User user =
                new User();


        user.setFullName(
                request
                        .fullName()
                        .trim()
        );


        user.setEmail(
                email
        );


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


        /*
         * Tài khoản đăng ký thông thường.
         *
         * Chưa liên kết Google.
         */
        user.setGoogleSubject(
                null
        );


        /*
         * Đăng ký email/password hiện tại
         * chưa có bước xác thực email.
         */
        user.setEmailVerified(
                false
        );


        /*
         * Public register LUÔN là USER.
         *
         * Không cho frontend truyền role.
         */
        user.setRole(
                Role.USER
        );


        user.setStatus(
                UserStatus.ACTIVE
        );


        User savedUser =
                userRepository.save(
                        user
                );


        return toResponse(
                savedUser
        );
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
                        .findByEmailIgnoreCase(
                                email
                        )
                        .orElseThrow(
                                () ->
                                        new UnauthorizedException(
                                                "Email hoặc mật khẩu không chính xác"
                                        )
                        );


        // =================================================
        // KIỂM TRA STATUS
        // =================================================

        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new UnauthorizedException(
                    "Tài khoản hiện không hoạt động"
            );
        }


        // =================================================
        // GOOGLE-ONLY ACCOUNT
        // =================================================

        /*
         * User được tạo bằng Google lần đầu sẽ:
         *
         * passwordHash = null
         *
         * Vì vậy không được gọi
         * passwordEncoder.matches() với passwordHash null.
         */
        if (
                user.getPasswordHash()
                        == null
                ||
                user.getPasswordHash()
                        .isBlank()
        ) {

            throw new UnauthorizedException(
                    "Tài khoản này đăng nhập bằng Google. "
                            + "Vui lòng chọn Tiếp tục với Google."
            );
        }


        // =================================================
        // CHECK PASSWORD
        // =================================================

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


        /*
         * Password login và Google login
         * dùng chung một hàm tạo JWT.
         */
        return buildAuthResponse(
                user
        );
    }


    // =====================================================
    // LOGIN GOOGLE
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
        // 2. TÌM BẰNG GOOGLE SUBJECT
        // =================================================

        User user =
                userRepository
                        .findByGoogleSubject(
                                google.subject()
                        )
                        .orElse(null);


        // =================================================
        // 3. CHƯA LINK GOOGLE
        //    → TÌM TIẾP BẰNG EMAIL
        // =================================================

        if (user == null) {

            user =
                    userRepository
                            .findByEmailIgnoreCase(
                                    googleEmail
                            )
                            .orElse(null);


            // =============================================
            // EMAIL ĐÃ CÓ TRONG DATABASE
            //
            // Ví dụ:
            //
            // User trước đây đăng ký:
            // abc@gmail.com + password
            //
            // Bây giờ login Google bằng:
            // abc@gmail.com
            //
            // → LINK vào User cũ.
            // → KHÔNG tạo User thứ hai.
            // =============================================

            if (user != null) {

                if (
                        user.getGoogleSubject()
                                != null
                                &&
                        !user.getGoogleSubject()
                                .equals(
                                        google.subject()
                                )
                ) {

                    throw new BadRequestException(
                            "Email này đã được liên kết với tài khoản Google khác"
                    );
                }


                user.setGoogleSubject(
                        google.subject()
                );


                user.setEmailVerified(
                        true
                );


                /*
                 * Nếu account cũ chưa có avatar,
                 * lấy avatar từ Google.
                 */
                if (
                        (
                            user.getAvatarUrl()
                                    == null
                            ||
                            user.getAvatarUrl()
                                    .isBlank()
                        )
                        &&
                        google.avatarUrl()
                                != null
                        &&
                        !google.avatarUrl()
                                .isBlank()
                ) {

                    user.setAvatarUrl(
                            google.avatarUrl()
                    );
                }


                /*
                 * Không đổi ROLE.
                 *
                 * Nếu Admin đã đổi:
                 *
                 * USER → AGENT
                 *
                 * thì nó vẫn là AGENT.
                 */
                user =
                        userRepository.save(
                                user
                        );
            }
        }


        // =================================================
        // 4. GMAIL HOÀN TOÀN MỚI
        //
        // KHÔNG CẦN REGISTER
        // =================================================

        if (user == null) {

            user =
                    new User();


            String googleName =
                    trimToNull(
                            google.fullName()
                    );


            user.setFullName(

                    googleName != null

                            ? googleName

                            : googleEmail
            );


            user.setEmail(
                    googleEmail
            );


            /*
             * Google Sign-In không cung cấp
             * số điện thoại trong flow này.
             *
             * User có thể nhập SĐT lúc ký gửi.
             */
            user.setPhone(
                    null
            );


            /*
             * Google-only account không có password.
             */
            user.setPasswordHash(
                    null
            );


            user.setGoogleSubject(
                    google.subject()
            );


            /*
             * Google đã xác minh email.
             */
            user.setEmailVerified(
                    true
            );


            user.setAvatarUrl(
                    trimToNull(
                            google.avatarUrl()
                    )
            );


            /*
             * Google đăng nhập lần đầu
             * LUÔN tạo USER.
             *
             * Chỉ Admin mới đổi USER → AGENT.
             */
            user.setRole(
                    Role.USER
            );


            user.setStatus(
                    UserStatus.ACTIVE
            );


            user =
                    userRepository.save(
                            user
                    );
        }


        // =================================================
        // 5. ACCOUNT STATUS
        // =================================================

        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new UnauthorizedException(
                    "Tài khoản hiện không hoạt động"
            );
        }


        // =================================================
        // 6. TẠO JWT GDBDS
        // =================================================

        return buildAuthResponse(
                user
        );
    }


    // =====================================================
    // BUILD AUTH RESPONSE
    //
    // CẢ LOCAL LOGIN VÀ GOOGLE LOGIN
    // ĐỀU ĐI QUA ĐÂY.
    // =====================================================

    private AuthResponse buildAuthResponse(
            User user
    ) {

        String token =
                jwtService.generateToken(
                        user
                );


        return new AuthResponse(

                token,

                "Bearer",

                jwtService
                        .getExpirationMs(),

                toResponse(
                        user
                )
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
                ||
                email.isBlank()
        ) {

            throw new BadRequestException(
                    "Email không được để trống"
            );
        }


        return email
                .trim()
                .toLowerCase(
                        Locale.ROOT
                );
    }


    // =====================================================
    // TRIM TO NULL
    // =====================================================

    private String trimToNull(
            String value
    ) {

        if (
                value == null
        ) {

            return null;
        }


        String trimmed =
                value.trim();


        return trimmed.isEmpty()

                ? null

                : trimmed;
    }
}