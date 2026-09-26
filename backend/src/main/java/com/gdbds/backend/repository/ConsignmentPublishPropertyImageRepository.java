package com.gdbds.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.PropertyImage;


public interface ConsignmentPublishPropertyImageRepository
        extends JpaRepository<PropertyImage, Long> {
}