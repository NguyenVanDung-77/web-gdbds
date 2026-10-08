package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.ProjectImage;
import com.gdbds.backend.enums.ProjectImageType;

public interface ProjectImageRepository
        extends JpaRepository<ProjectImage, Long> {

    // =====================================================
    // TẤT CẢ ẢNH CỦA DỰ ÁN
    //
    // Giữ lại để tương thích code hiện tại.
    //
    // Ảnh primary được ưu tiên trước,
    // sau đó sortOrder và id.
    // =====================================================

    List<ProjectImage>
    findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
            Long projectId
    );


    // =====================================================
    // TẤT CẢ ẢNH CỦA DỰ ÁN THEO THỨ TỰ
    //
    // Không ưu tiên primary.
    // Hữu ích khi Agent quản lý toàn bộ thư viện ảnh.
    // =====================================================

    List<ProjectImage>
    findAllByProjectIdOrderBySortOrderAscIdAsc(
            Long projectId
    );


    // =====================================================
    // ẢNH THEO LOẠI
    //
    // COVER
    // OVERVIEW
    // FLOOR_PLAN
    // GALLERY
    // =====================================================

    List<ProjectImage>
    findAllByProjectIdAndImageTypeOrderBySortOrderAscIdAsc(
            Long projectId,
            ProjectImageType imageType
    );


    // =====================================================
    // ẢNH CHÍNH THEO LOẠI
    //
    // Ví dụ:
    //
    // projectId = 5
    // imageType = COVER
    // primary = true
    //
    // → lấy ảnh đại diện chính của dự án.
    // =====================================================

    Optional<ProjectImage>
    findFirstByProjectIdAndImageTypeAndPrimaryTrueOrderBySortOrderAscIdAsc(
            Long projectId,
            ProjectImageType imageType
    );


    // =====================================================
    // TÌM ẢNH THEO ID + PROJECT
    //
    // Giữ lại từ code cũ.
    //
    // Dùng để tránh xóa / sửa ảnh của project khác.
    // =====================================================

    Optional<ProjectImage>
    findByIdAndProjectId(
            Long id,
            Long projectId
    );


    // =====================================================
    // ĐẾM TẤT CẢ ẢNH CỦA PROJECT
    //
    // Giữ lại từ code cũ.
    // =====================================================

    long countByProjectId(
            Long projectId
    );


    // =====================================================
    // ĐẾM ẢNH THEO LOẠI
    // =====================================================

    long countByProjectIdAndImageType(
            Long projectId,
            ProjectImageType imageType
    );
}