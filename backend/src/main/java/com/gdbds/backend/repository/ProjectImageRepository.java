package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.ProjectImage;

public interface ProjectImageRepository
        extends JpaRepository<ProjectImage, Long> {

    List<ProjectImage>
    findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
            Long projectId
    );

    Optional<ProjectImage>
    findByIdAndProjectId(
            Long id,
            Long projectId
    );

    long countByProjectId(
            Long projectId
    );
}