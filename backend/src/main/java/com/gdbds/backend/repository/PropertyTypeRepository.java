package com.gdbds.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.PropertyType;
import com.gdbds.backend.enums.RecordStatus;

public interface PropertyTypeRepository
        extends JpaRepository<PropertyType, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, Long id);

    List<PropertyType> findAllByStatusOrderByNameAsc(
            RecordStatus status
    );
}