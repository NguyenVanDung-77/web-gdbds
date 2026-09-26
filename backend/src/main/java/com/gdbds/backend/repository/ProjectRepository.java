package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.Project;
import com.gdbds.backend.enums.RecordStatus;

public interface ProjectRepository
        extends JpaRepository<Project, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(
            String slug,
            Long id
    );

    Optional<Project> findBySlugAndStatus(
            String slug,
            RecordStatus status
    );

    List<Project> findAllByStatusOrderByNameAsc(
            RecordStatus status
    );

    long countByStatus(
        RecordStatus status
);
}