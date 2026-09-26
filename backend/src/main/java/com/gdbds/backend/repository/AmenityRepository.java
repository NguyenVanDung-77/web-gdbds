package com.gdbds.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.Amenity;
import com.gdbds.backend.enums.RecordStatus;

public interface AmenityRepository
        extends JpaRepository<Amenity, Long> {

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(
            String slug,
            Long id
    );

    List<Amenity> findAllByStatusOrderByNameAsc(
            RecordStatus status
    );
}