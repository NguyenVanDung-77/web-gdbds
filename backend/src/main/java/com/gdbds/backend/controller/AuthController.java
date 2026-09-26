package com.gdbds.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.GoogleLoginRequest;
import com.gdbds.backend.dto.request.LoginRequest;
import com.gdbds.backend.dto.request.RegisterRequest;
import com.gdbds.backend.dto.response.AuthResponse;
import com.gdbds.backend.dto.response.MessageResponse;
import com.gdbds.backend.dto.response.UserResponse;
import com.gdbds.backend.service.AuthService;

import jakarta.validation.Valid;



@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(
            AuthService authService
    ) {
        this.authService =
                authService;
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(
            @Valid
            @RequestBody RegisterRequest request
    ) {

        return ResponseEntity
                .status(
                        HttpStatus.CREATED
                )
                .body(
                        authService.register(
                                request
                        )
                );
    }

    @PostMapping("/login")
    public AuthResponse login(
            @Valid
            @RequestBody LoginRequest request
    ) {

        return authService.login(
                request
        );
    }

    /*
     * JWT stateless:
     * Frontend phải xóa token khi logout.
     */
    @PostMapping("/logout")
    public MessageResponse logout() {

        return new MessageResponse(
                "Đăng xuất thành công"
        );
    }

    @PostMapping("/google")
        public ResponseEntity<AuthResponse>
        googleLogin(
                @Valid
                @RequestBody
                GoogleLoginRequest request
        ) {

        return ResponseEntity.ok(
                authService.googleLogin(
                        request
                )
        );
        }
}