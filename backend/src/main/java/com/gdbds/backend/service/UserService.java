package com.gdbds.backend.service;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.ChangePasswordRequest;
import com.gdbds.backend.dto.response.UserResponse;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.exception.UnauthorizedException;
import com.gdbds.backend.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthService authService;

    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthService authService
    ) {

        this.userRepository =
                userRepository;

        this.passwordEncoder =
                passwordEncoder;

        this.authService =
                authService;
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser() {

        return authService.toResponse(
                getCurrentUserEntity()
        );
    }

    @Transactional
    public void changePassword(
            ChangePasswordRequest request
    ) {

        User user =
                getCurrentUserEntity();

        if (
                !passwordEncoder.matches(
                        request.oldPassword(),
                        user.getPasswordHash()
                )
        ) {

            throw new UnauthorizedException(
                    "Mật khẩu hiện tại không chính xác"
            );
        }

        if (
                passwordEncoder.matches(
                        request.newPassword(),
                        user.getPasswordHash()
                )
        ) {

            throw new UnauthorizedException(
                    "Mật khẩu mới phải khác mật khẩu hiện tại"
            );
        }

        user.setPasswordHash(
                passwordEncoder.encode(
                        request.newPassword()
                )
        );

        userRepository.save(user);
    }

    public User getCurrentUserEntity() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (
                authentication == null
                        ||
                !authentication.isAuthenticated()
        ) {

            throw new UnauthorizedException(
                    "Bạn chưa đăng nhập"
            );
        }

        String email =
                authentication.getName();

        return userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy tài khoản"
                        )
                );
    }
}