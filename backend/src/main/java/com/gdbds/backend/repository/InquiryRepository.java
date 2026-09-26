package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.gdbds.backend.entity.Inquiry;
import com.gdbds.backend.enums.InquiryStatus;


public interface InquiryRepository
        extends JpaRepository<Inquiry, Long> {


    // =====================================================
    // DANH SÁCH TẤT CẢ YÊU CẦU
    // =====================================================

    List<Inquiry> findAllByOrderByCreatedAtDesc();


    // =====================================================
    // DANH SÁCH THEO TRẠNG THÁI
    // =====================================================

    List<Inquiry> findAllByStatusOrderByCreatedAtDesc(
            InquiryStatus status
    );


    // =====================================================
    // ĐẾM THEO TRẠNG THÁI
    // =====================================================

    long countByStatus(
            InquiryStatus status
    );


    // =====================================================
    // LOCK INQUIRY
    //
    // Dùng native SQL FOR UPDATE để tương thích
    // với MariaDB hiện tại của dự án.
    //
    // Method này BẮT BUỘC phải được gọi bên trong
    // @Transactional.
    //
    // Mục đích:
    //
    // Agent A bấm "Tiếp nhận"
    // Agent B cũng bấm "Tiếp nhận" cùng lúc
    //
    // => chỉ 1 transaction được xử lý trước.
    // => Agent còn lại sẽ thấy Inquiry đã có người nhận.
    // =====================================================

    @Query(
            value = """
                    SELECT *
                    FROM inquiries
                    WHERE id = :id
                    FOR UPDATE
                    """,
            nativeQuery = true
    )
    Optional<Inquiry> findByIdForUpdate(
            @Param("id")
            Long id
    );
}