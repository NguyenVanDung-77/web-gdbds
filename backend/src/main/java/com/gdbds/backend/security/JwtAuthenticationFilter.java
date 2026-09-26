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

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final AuthenticationEntryPoint authenticationEntryPoint;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository,
            AuthenticationEntryPoint authenticationEntryPoint
    ) {

        this.jwtService =
                jwtService;

        this.userRepository =
                userRepository;

        this.authenticationEntryPoint =
                authenticationEntryPoint;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    )
            throws ServletException,
            IOException {

        String header =
                request.getHeader(
                        "Authorization"
                );

        // Không có JWT -> để SecurityConfig quyết định
        if (
                header == null
                        ||
                !header.startsWith(
                        "Bearer "
                )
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

            String email =
                    jwtService.extractEmail(
                            token
                    );

            if (
                    SecurityContextHolder
                            .getContext()
                            .getAuthentication()
                            == null
            ) {

                User user =
                        userRepository
                                .findByEmailIgnoreCase(
                                        email
                                )
                                .orElse(null);

                if (
                        user == null
                                ||
                        user.getStatus()
                                != UserStatus.ACTIVE
                ) {

                    authenticationEntryPoint
                            .commence(
                                    request,
                                    response,
                                    new BadCredentialsException(
                                            "Invalid account"
                                    )
                            );

                    return;
                }

                /*
                 * Role lấy từ DATABASE,
                 * không tin role nằm trong request/client.
                 */
                SimpleGrantedAuthority authority =
                        new SimpleGrantedAuthority(
                                "ROLE_"
                                        + user
                                        .getRole()
                                        .name()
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
                                .buildDetails(
                                        request
                                )
                );

                SecurityContextHolder
                        .getContext()
                        .setAuthentication(
                                authentication
                        );
            }

        } catch (
                JwtException
                |
                IllegalArgumentException exception
        ) {

            authenticationEntryPoint
                    .commence(
                            request,
                            response,
                            new BadCredentialsException(
                                    "Invalid token",
                                    exception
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