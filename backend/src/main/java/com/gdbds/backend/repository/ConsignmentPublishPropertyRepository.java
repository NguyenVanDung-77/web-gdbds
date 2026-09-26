package com.gdbds.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.Property;


public interface ConsignmentPublishPropertyRepository
        extends JpaRepository<Property, Long> {
}