package com.gdbds.backend.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.gdbds.backend.enums.ProjectSaleStatus;
import com.gdbds.backend.enums.RecordStatus;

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
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
        name = "projects",
        indexes = {
                @Index(
                        name = "idx_projects_slug",
                        columnList = "slug"
                ),
                @Index(
                        name = "idx_projects_status",
                        columnList = "status"
                ),
                @Index(
                        name = "idx_projects_sale_status",
                        columnList = "sale_status"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Project {

    // =====================================================
    // ID
    // =====================================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // =====================================================
    // THÔNG TIN CƠ BẢN
    // =====================================================

    @Column(
            nullable = false,
            length = 255
    )
    private String name;


    @Column(
            nullable = false,
            unique = true,
            length = 255
    )
    private String slug;


    @Column(
            name = "project_code",
            length = 50
    )
    private String projectCode;


    @Column(length = 500)
    private String address;


    @Column(length = 255)
    private String developer;


    // =====================================================
    // VỊ TRÍ
    // =====================================================

    @Column(
            precision = 10,
            scale = 7
    )
    private BigDecimal latitude;


    @Column(
            precision = 10,
            scale = 7
    )
    private BigDecimal longitude;


    // =====================================================
    // TỔNG QUAN DỰ ÁN
    // =====================================================

    /*
     * Nội dung phần:
     * "Tổng quan dự án"
     *
     * Ảnh của phần tổng quan sẽ được quản lý riêng
     * trong bảng project_images với loại OVERVIEW.
     */
    @Column(
            name = "description",
            columnDefinition = "TEXT"
    )
    private String description;


    // =====================================================
    // MẶT BẰNG
    // =====================================================

    /*
     * Nội dung mô tả mặt bằng.
     *
     * Ví dụ:
     * - Mặt bằng tổng thể
     * - Phân khu
     * - Thiết kế block
     * - Thiết kế căn hộ
     *
     * Ảnh mặt bằng sẽ được lưu trong project_images
     * với loại FLOOR_PLAN.
     */
    @Column(
            name = "floor_plan_info",
            columnDefinition = "TEXT"
    )
    private String floorPlanInfo;


    // =====================================================
    // QUY MÔ
    // =====================================================

    /*
     * Ví dụ:
     *
     * Tổng diện tích: 10 ha
     * Số block: 5
     * Số tầng: 30
     * Tổng số căn: 1.200 căn
     *
     * Dùng TEXT để Agent có thể nhập linh hoạt.
     */
    @Column(
            name = "scale_info",
            columnDefinition = "TEXT"
    )
    private String scaleInfo;


    // =====================================================
    // GIÁ
    // =====================================================

    /*
     * Không dùng một con số cố định vì giá dự án
     * có thể được mô tả theo nhiều dạng:
     *
     * "Từ 2,5 tỷ/căn"
     * "35 - 50 triệu/m²"
     * "Liên hệ"
     *
     * Vì vậy lưu dạng TEXT sẽ phù hợp hơn.
     */
    @Column(
            name = "price_info",
            columnDefinition = "TEXT"
    )
    private String priceInfo;


    // =====================================================
    // PHÁP LÝ
    // =====================================================

    @Column(
            name = "legal_info",
            columnDefinition = "TEXT"
    )
    private String legalInfo;


    // =====================================================
    // NĂM BÀN GIAO
    // =====================================================

    @Column(name = "handover_year")
    private Integer handoverYear;


    // =====================================================
    // TÌNH TRẠNG MỞ BÁN
    // =====================================================

    /*
     * UPCOMING
     *      → Sắp mở bán
     *
     * SELLING
     *      → Đang mở bán
     *
     * HANDED_OVER
     *      → Đã bàn giao
     *
     * Đây KHÔNG phải trạng thái ẩn / hiện.
     */
    @Enumerated(EnumType.STRING)
    @Column(
            name = "sale_status",
            nullable = false,
            length = 30
    )
    private ProjectSaleStatus saleStatus =
            ProjectSaleStatus.UPCOMING;


    // =====================================================
    // TRẠNG THÁI HIỂN THỊ
    // =====================================================

    /*
     * ACTIVE
     *      → Dự án được hiển thị.
     *
     * INACTIVE
     *      → Dự án bị ẩn.
     *
     * Tách riêng hoàn toàn với saleStatus.
     */
    @Enumerated(EnumType.STRING)
    @Column(
            nullable = false,
            length = 30
    )
    private RecordStatus status =
            RecordStatus.ACTIVE;


    // =====================================================
    // TIỆN ÍCH
    // =====================================================

    /*
     * Hibernate sử dụng bảng trung gian:
     *
     * project_amenities
     *
     * project_id
     * amenity_id
     */
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "project_amenities",

            joinColumns =
                    @JoinColumn(
                            name = "project_id"
                    ),

            inverseJoinColumns =
                    @JoinColumn(
                            name = "amenity_id"
                    ),

            uniqueConstraints = {
                    @UniqueConstraint(
                            name = "uk_project_amenity",
                            columnNames = {
                                    "project_id",
                                    "amenity_id"
                            }
                    )
            }
    )
    private Set<Amenity> amenities =
            new HashSet<>();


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


    // =====================================================
    // UPDATED AT
    // =====================================================

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}