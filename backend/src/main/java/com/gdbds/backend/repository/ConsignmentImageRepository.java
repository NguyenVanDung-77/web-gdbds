package com.gdbds.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.ConsignmentImage;

public interface ConsignmentImageRepository
        extends JpaRepository<ConsignmentImage, Long> {

    List<ConsignmentImage>
    findAllByConsignmentIdOrderBySortOrderAscIdAsc(
            Long consignmentId
    );

     void deleteAllByConsignmentId(
            Long consignmentId
    );
}