package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.gdbds.backend.entity.Consignment;
import com.gdbds.backend.enums.ConsignmentStatus;

public interface ConsignmentRepository
        extends JpaRepository<Consignment, Long> {

    List<Consignment> findAllByOrderByCreatedAtDesc();

    List<Consignment> findAllByStatusOrderByCreatedAtDesc(
            ConsignmentStatus status
    );

    long countByStatus(
            ConsignmentStatus status
    );

   
        @Query(
                value = """
                        SELECT *
                        FROM consignments
                        WHERE id = :id
                        FOR UPDATE
                        """,
                nativeQuery = true
        )
        Optional<Consignment> findByIdForUpdate(
                @Param("id")
                Long id
        );
}