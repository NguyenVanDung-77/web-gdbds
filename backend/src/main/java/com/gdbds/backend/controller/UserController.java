package com.gdbds.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.ChangePasswordRequest;
import com.gdbds.backend.dto.response.MessageResponse;
import com.gdbds.backend.dto.response.UserResponse;
import com.gdbds.backend.service.UserService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService service;

    public UserController(
            UserService service
    ) {
        this.service = service;
    }

    @GetMapping("/me")
    public UserResponse getMe() {

        return service.getCurrentUser();
    }

    @PutMapping("/change-password")
    public MessageResponse changePassword(
            @Valid
            @RequestBody
            ChangePasswordRequest request
    ) {

        service.changePassword(
                request
        );

        return new MessageResponse(
                "Đổi mật khẩu thành công"
        );
    }
}