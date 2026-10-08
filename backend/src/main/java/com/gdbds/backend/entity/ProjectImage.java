package com.gdbds.backend.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;

import com.gdbds.backend.enums.ProjectImageType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "project_images",
        indexes = {
                @Index(
                        name = "idx_project_images_project",
                        columnList = "project_id"
                ),
                @Index(
                        name = "idx_project_images_type",
                        columnList = "image_type"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProjectImage {

    // =====================================================
    // ID
    // =====================================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // =====================================================
    // PROJECT
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "project_id",
            nullable = false
    )
    private Project project;


    // =====================================================
    // IMAGE URL
    // =====================================================

    /*
     * Local:
     * /uploads/...
     *
     * Deploy:
     * https://res.cloudinary.com/...
     */
    @Column(
            name = "image_url",
            nullable = false,
            length = 1000
    )
    private String imageUrl;


    // =====================================================
    // LOẠI ẢNH
    // =====================================================

    /*
     * COVER
     *      → Ảnh đại diện của dự án
     *
     * OVERVIEW
     *      → Ảnh phần Tổng quan dự án
     *
     * FLOOR_PLAN
     *      → Ảnh phần Mặt bằng
     *
     * GALLERY
     *      → Ảnh thư viện khác
     */
    @Enumerated(EnumType.STRING)
    @Column(
            name = "image_type",
            nullable = false,
            length = 30
    )
    private ProjectImageType imageType =
            ProjectImageType.GALLERY;


    // =====================================================
    // ALT TEXT
    // =====================================================

    /*
     * Nội dung mô tả ảnh.
     *
     * Ví dụ:
     * "Mặt bằng tổng thể dự án Vinhomes"
     */
    @Column(
            name = "alt_text",
            length = 255
    )
    private String altText;


    // =====================================================
    // THỨ TỰ HIỂN THỊ
    // =====================================================

    /*
     * 0, 1, 2, 3...
     *
     * Agent có thể sắp xếp thứ tự ảnh.
     */
    @Column(
            name = "sort_order",
            nullable = false
    )
    private Integer sortOrder = 0;


    // =====================================================
    // ẢNH CHÍNH
    // =====================================================

    /*
     * Giữ lại field primary của hệ thống cũ.
     *
     * Với COVER:
     * primary = true
     * sẽ là ảnh đại diện chính của dự án.
     *
     * Không xóa field này để tránh ảnh hưởng
     * code hiện tại.
     */
    @Column(
            name = "is_primary",
            nullable = false
    )
    private Boolean primary = false;


    // =====================================================
    // CREATED AT
    // =====================================================

    @CreationTimestamp
    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;
}