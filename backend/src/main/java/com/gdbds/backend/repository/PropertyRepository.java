package com.gdbds.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.gdbds.backend.entity.Property;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;


public interface PropertyRepository
        extends JpaRepository<Property, Long>,
        JpaSpecificationExecutor<Property> {


    // =====================================================
    // EXISTS BY CODE
    // =====================================================

    boolean existsByCode(
            String code
    );


    boolean existsByCodeAndIdNot(
            String code,
            Long id
    );


    // =====================================================
    // EXISTS BY SLUG
    // =====================================================

    boolean existsBySlug(
            String slug
    );


    boolean existsBySlugAndIdNot(
            String slug,
            Long id
    );


    // =====================================================
    // ADMIN LIST
    // =====================================================

    List<Property>
    findAllByDeletedAtIsNullOrderByCreatedAtDesc();


    // =====================================================
    // PUBLIC LIST
    // =====================================================

    List<Property>
    findAllByDeletedAtIsNullAndStatusInOrderByCreatedAtDesc(
            Collection<PropertyStatus> statuses
    );


    // =====================================================
    // PUBLIC DETAIL
    // =====================================================

    Optional<Property>
    findBySlugAndDeletedAtIsNullAndStatusIn(
            String slug,
            Collection<PropertyStatus> statuses
    );


    // =====================================================
    // LOCK PROPERTY
    //
    // Dùng native SQL để tương thích MariaDB hiện tại.
    //
    // Bắt buộc gọi bên trong @Transactional.
    //
    // Mục đích:
    //
    // Inquiry #10 -> Property #5
    // Inquiry #11 -> Property #5
    //
    // Agent A chốt Inquiry #10
    // Agent B chốt Inquiry #11 cùng lúc
    //
    // => Property #5 bị khóa trong transaction.
    // => Chỉ một giao dịch được phép chốt trước.
    // =====================================================

    @Query(
            value = """
                    SELECT *
                    FROM properties
                    WHERE id = :id
                    FOR UPDATE
                    """,
            nativeQuery = true
    )
    Optional<Property> findByIdForUpdate(
            @Param("id")
            Long id
    );


    // =====================================================
    // DASHBOARD COUNTS
    // =====================================================

    long countByDeletedAtIsNull();


    long countByDeletedAtIsNullAndStatus(
            PropertyStatus status
    );


    long countByDeletedAtIsNullAndTransactionType(
            TransactionType transactionType
    );


    long countByDeletedAtIsNullAndVerifiedTrue();


    long countByDeletedAtIsNullAndVerifiedFalse();
}