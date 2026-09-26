package com.gdbds.backend.service;

import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.AdminUserCreateRequest;
import com.gdbds.backend.dto.request.AdminUserUpdateRequest;
import com.gdbds.backend.dto.request.UserRoleUpdateRequest;
import com.gdbds.backend.dto.request.UserStatusUpdateRequest;
import com.gdbds.backend.dto.response.UserResponse;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.UserRepository;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;

    public AdminUserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            UserService userService
    ) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userService = userService;
    }

    // =====================================================
    // CREATE
    // =====================================================

    @Transactional
    public UserResponse create(
            AdminUserCreateRequest request
    ) {

        String email =
                request.email()
                        .trim()
                        .toLowerCase(Locale.ROOT);

        if (
                userRepository
                        .existsByEmailIgnoreCase(email)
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

        user.setRole(
                request.role()
        );

        user.setStatus(
                UserStatus.ACTIVE
        );

        return toResponse(
                userRepository.save(user)
        );
    }

    // =====================================================
    // LIST
    // =====================================================

    @Transactional(readOnly = true)
    public List<UserResponse> getAll(
            Role role,
            UserStatus status
    ) {

        List<User> users;

        if (
                role != null
                        &&
                status != null
        ) {

            users =
                    userRepository
                            .findAllByRoleAndStatusOrderByCreatedAtDesc(
                                    role,
                                    status
                            );

        } else if (role != null) {

            users =
                    userRepository
                            .findAllByRoleOrderByCreatedAtDesc(
                                    role
                            );

        } else if (status != null) {

            users =
                    userRepository
                            .findAllByStatusOrderByCreatedAtDesc(
                                    status
                            );

        } else {

            users =
                    userRepository
                            .findAllByOrderByCreatedAtDesc();
        }

        return users
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // =====================================================
    // DETAIL
    // =====================================================

    @Transactional(readOnly = true)
    public UserResponse getById(
            Long id
    ) {

        return toResponse(
                findEntity(id)
        );
    }

    // =====================================================
    // UPDATE PROFILE
    // =====================================================

    @Transactional
    public UserResponse update(
            Long id,
            AdminUserUpdateRequest request
    ) {

        User user =
                findEntity(id);

        user.setFullName(
                request.fullName().trim()
        );

        user.setPhone(
                trimToNull(
                        request.phone()
                )
        );

        user.setAvatarUrl(
                trimToNull(
                        request.avatarUrl()
                )
        );

        return toResponse(
                userRepository.save(user)
        );
    }

    // =====================================================
    // UPDATE ROLE
    // =====================================================

    @Transactional
    public UserResponse updateRole(
            Long id,
            UserRoleUpdateRequest request
    ) {

        User target =
                findEntity(id);

        User currentAdmin =
                userService
                        .getCurrentUserEntity();

        /*
         * Không cho Admin tự hạ quyền chính mình.
         */
        if (
                target.getId()
                        .equals(currentAdmin.getId())
                        &&
                request.role()
                        != Role.ADMIN
        ) {

            throw new BadRequestException(
                    "Bạn không thể tự hạ quyền ADMIN của chính mình"
            );
        }

        target.setRole(
                request.role()
        );

        return toResponse(
                userRepository.save(target)
        );
    }

    // =====================================================
    // UPDATE STATUS
    // =====================================================

    @Transactional
    public UserResponse updateStatus(
            Long id,
            UserStatusUpdateRequest request
    ) {

        User target =
                findEntity(id);

        User currentAdmin =
                userService
                        .getCurrentUserEntity();

        /*
         * Không được tự khóa chính mình.
         */
        if (
                target.getId()
                        .equals(currentAdmin.getId())
                        &&
                request.status()
                        == UserStatus.BLOCKED
        ) {

            throw new BadRequestException(
                    "Bạn không thể tự khóa tài khoản của chính mình"
            );
        }

        target.setStatus(
                request.status()
        );

        return toResponse(
                userRepository.save(target)
        );
    }

    private User findEntity(
            Long id
    ) {

        return userRepository
                .findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy tài khoản có id = "
                                        + id
                        )
                );
    }

    private UserResponse toResponse(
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

    private String trimToNull(
            String value
    ) {

        if (value == null) {
            return null;
        }

        String trimmed =
                value.trim();

        return trimmed.isEmpty()
                ? null
                : trimmed;
    }
}