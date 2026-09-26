package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;


public interface UserRepository
        extends JpaRepository<User, Long> {

    /*
     * ==========================================
     * AUTH
     * ==========================================
     */

    Optional<User> findByEmailIgnoreCase(
            String email
    );

    boolean existsByEmailIgnoreCase(
            String email
    );

    /*
     * Google Login
     */
    Optional<User> findByGoogleSubject(
            String googleSubject
    );


    /*
     * ==========================================
     * ADMIN / USERS
     * ==========================================
     */

    List<User> findAllByOrderByCreatedAtDesc();


    List<User> findAllByRoleOrderByCreatedAtDesc(
            Role role
    );


    List<User> findAllByStatusOrderByCreatedAtDesc(
            UserStatus status
    );


    List<User> findAllByRoleAndStatusOrderByCreatedAtDesc(
            Role role,
            UserStatus status
    );


    /*
     * ==========================================
     * DASHBOARD
     * ==========================================
     */

    long countByRole(
            Role role
    );


    long countByStatus(
            UserStatus status
    );
}