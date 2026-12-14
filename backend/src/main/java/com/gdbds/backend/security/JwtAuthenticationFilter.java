
package com.gdbds.backend.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.repository.UserRepository;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    public static final String CLAIMS_ATTRIBUTE =
            "gdbds.jwt.claims";

    private final JwtService jwtService;

    private final TokenRevocationService
            revocationService;

    private final UserRepository userRepository;

    private final AuthenticationEntryPoint
            authenticationEntryPoint;

    public JwtAuthenticationFilter(

            JwtService jwtService,

            TokenRevocationService revocationService,

            UserRepository userRepository,

            AuthenticationEntryPoint authenticationEntryPoint

    ) {

        this.jwtService = jwtService;

        this.revocationService =
                revocationService;

        this.userRepository =
                userRepository;

        this.authenticationEntryPoint =
                authenticationEntryPoint;
    }

    // =====================================================
    // PUBLIC AUTHENTICATION ENDPOINTS
    // =====================================================

    @Override
    protected boolean shouldNotFilter(
            HttpServletRequest request
    ) {

        String path =
                request.getServletPath();

        if (path == null || path.isEmpty()) {

            path = request.getRequestURI()
                    .substring(
                            request.getContextPath().length()
                    );
        }

        return "POST".equals(request.getMethod())

                && (
                        path.equals("/api/auth/login")

                        || path.equals("/api/auth/register")

                        || path.equals("/api/auth/google")
                );
    }

    // =====================================================
    // AUTHENTICATION FILTER
    // =====================================================

    @Override
    protected void doFilterInternal(

            HttpServletRequest request,

            HttpServletResponse response,

            FilterChain filterChain

    ) throws ServletException, IOException {

        String header =
                request.getHeader(
                        "Authorization"
                );

        if (
                header == null

                || !header.startsWith("Bearer ")
        ) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }

        String token =
                header.substring(7);

        try {

            // =================================================
            // 1. CHECK TOKEN LENGTH
            // =================================================

            if (
                    token.isBlank()

                    || token.length() > 4096
            ) {

                throw new BadCredentialsException(
                        "Invalid token"
                );
            }

            // =================================================
            // 2. VERIFY JWT
            // =================================================

            Claims claims =
                    jwtService.extractClaims(
                            token
                    );

            // =================================================
            // 3. CHECK TOKEN REVOCATION
            // =================================================

            if (
                    revocationService.isRevoked(
                            claims.getId()
                    )
            ) {

                throw new BadCredentialsException(
                        "Invalid token"
                );
            }

            // =================================================
            // 4. FIND USER
            // =================================================

            User user =
                    userRepository
                            .findByEmailIgnoreCase(
                                    claims.getSubject()
                            )
                            .orElse(null);

            // =================================================
            // 5. CHECK ACCOUNT STATUS
            // =================================================

            if (
                    user == null

                    || user.getStatus()
                            != UserStatus.ACTIVE
            ) {

                throw new BadCredentialsException(
                        "Invalid account"
                );
            }

            // =================================================
            // 6. CHECK SECURITY STAMP AND ROLE
            // =================================================

            if (
                    !jwtService.matchesUser(
                            claims,
                            user
                    )
            ) {

                throw new BadCredentialsException(
                        "Invalid token"
                );
            }

            // =================================================
            // 7. LOAD AUTHORITY FROM DATABASE
            // =================================================

            SimpleGrantedAuthority authority =
                    new SimpleGrantedAuthority(
                            "ROLE_"
                                    + user.getRole().name()
                    );

            UsernamePasswordAuthenticationToken
                    authentication =

                    new UsernamePasswordAuthenticationToken(

                            user.getEmail(),

                            null,

                            List.of(authority)
                    );

            authentication.setDetails(

                    new WebAuthenticationDetailsSource()
                            .buildDetails(request)
            );

            SecurityContextHolder
                    .getContext()
                    .setAuthentication(
                            authentication
                    );

            // Chuyển JWT claims đã được xác thực
            // cho AuthController khi logout
            request.setAttribute(
                    CLAIMS_ATTRIBUTE,
                    claims
            );

        } catch (

                JwtException

                | IllegalArgumentException

                | BadCredentialsException exception

        ) {

            SecurityContextHolder.clearContext();

            authenticationEntryPoint.commence(

                    request,

                    response,

                    new BadCredentialsException(
                            "Invalid token"
                    )
            );

            return;
        }

        filterChain.doFilter(
                request,
                response
        );
    }
}
