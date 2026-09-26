package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.PropertyImage;

public interface PropertyImageRepository
        extends JpaRepository<PropertyImage, Long> {

    List<PropertyImage>
    findAllByPropertyIdOrderByPrimaryDescSortOrderAscIdAsc(
            Long propertyId
    );

    Optional<PropertyImage>
    findByIdAndPropertyId(
            Long id,
            Long propertyId
    );

    long countByPropertyId(
            Long propertyId
    );
}