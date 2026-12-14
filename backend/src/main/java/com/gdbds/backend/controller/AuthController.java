
package com.gdbds.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RestController;

import com.gdbds.backend.dto.request.GoogleLoginRequest;
import com.gdbds.backend.dto.request.LoginRequest;
import com.gdbds.backend.dto.request.RegisterRequest;

import com.gdbds.backend.dto.response.AuthResponse;
import com.gdbds.backend.dto.response.MessageResponse;
import com.gdbds.backend.dto.response.UserResponse;

import com.gdbds.backend.security.JwtAuthenticationFilter;
import com.gdbds.backend.security.TokenRevocationService;

import com.gdbds.backend.service.AuthService;

import io.jsonwebtoken.Claims;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    private final TokenRevocationService
            revocationService;

    public AuthController(

            AuthService authService,

            TokenRevocationService revocationService

    ) {

        this.authService =
                authService;

        this.revocationService =
                revocationService;
    }

    // =====================================================
    // REGISTER
    // =====================================================

    @PostMapping("/register")
    public ResponseEntity<UserResponse> register(

            @Valid
            @RequestBody RegisterRequest request

    ) {

        return ResponseEntity

                .status(HttpStatus.CREATED)

                .body(
                        authService.register(
                                request
                        )
                );
    }

    // =====================================================
    // LOGIN
    // =====================================================

    @PostMapping("/login")
    public AuthResponse login(

            @Valid
            @RequestBody LoginRequest request

    ) {

        return authService.login(
                request
        );
    }

    // =====================================================
    // SECURE LOGOUT
    // =====================================================

    @PostMapping("/logout")
    public MessageResponse logout(

            @RequestAttribute(
                    JwtAuthenticationFilter.CLAIMS_ATTRIBUTE
            )
            Claims claims

    ) {

        // Thu hồi JWT tại Backend
        revocationService.revoke(
                claims
        );

        return new MessageResponse(
                "Đăng xuất thành công"
        );
    }

    // =====================================================
    // GOOGLE LOGIN
    // =====================================================

    @PostMapping("/google")
    public ResponseEntity<AuthResponse> googleLogin(

            @Valid
            @RequestBody GoogleLoginRequest request

    ) {

        return ResponseEntity.ok(

                authService.googleLogin(
                        request
                )
        );
    }
}
