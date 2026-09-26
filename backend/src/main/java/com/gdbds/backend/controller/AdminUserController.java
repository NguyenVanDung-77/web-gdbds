package com.gdbds.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.AdminUserCreateRequest;
import com.gdbds.backend.dto.request.AdminUserUpdateRequest;
import com.gdbds.backend.dto.request.UserRoleUpdateRequest;
import com.gdbds.backend.dto.request.UserStatusUpdateRequest;
import com.gdbds.backend.dto.response.UserResponse;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.service.AdminUserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin/users")
public class AdminUserController {

    private final AdminUserService service;

    public AdminUserController(
            AdminUserService service
    ) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(
            @Valid
            @RequestBody
            AdminUserCreateRequest request
    ) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(
                        service.create(request)
                );
    }

    @GetMapping
    public List<UserResponse> getAll(

            @RequestParam(
                    required = false
            )
            Role role,

            @RequestParam(
                    required = false
            )
            UserStatus status
    ) {

        return service.getAll(
                role,
                status
        );
    }

    @GetMapping("/{id}")
    public UserResponse getById(
            @PathVariable Long id
    ) {

        return service.getById(id);
    }

    @PutMapping("/{id}")
    public UserResponse update(
            @PathVariable Long id,

            @Valid
            @RequestBody
            AdminUserUpdateRequest request
    ) {

        return service.update(
                id,
                request
        );
    }

    @PatchMapping("/{id}/role")
    public UserResponse updateRole(
            @PathVariable Long id,

            @Valid
            @RequestBody
            UserRoleUpdateRequest request
    ) {

        return service.updateRole(
                id,
                request
        );
    }

    @PatchMapping("/{id}/status")
    public UserResponse updateStatus(
            @PathVariable Long id,

            @Valid
            @RequestBody
            UserStatusUpdateRequest request
    ) {

        return service.updateStatus(
                id,
                request
        );
    }
}