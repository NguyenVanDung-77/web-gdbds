package com.gdbds.backend.service;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.gdbds.backend.entity.User;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.UserRepository;


@Service
public class CurrentUserService {

    private final UserRepository
            userRepository;


    public CurrentUserService(
            UserRepository userRepository
    ) {

        this.userRepository =
                userRepository;
    }


    public User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();


        if (
                authentication == null
                        ||
                !authentication.isAuthenticated()
        ) {

            throw new ResourceNotFoundException(
                    "Không tìm thấy tài khoản đăng nhập"
            );
        }


        String email =
                authentication.getName();


        return userRepository
                .findByEmailIgnoreCase(email)
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy tài khoản: "
                                                + email
                                )
                );
    }
}