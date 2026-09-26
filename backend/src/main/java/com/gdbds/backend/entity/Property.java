package com.gdbds.backend.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;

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
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Table(
        name = "properties",
        indexes = {

                @Index(
                        name = "idx_properties_project",
                        columnList = "project_id"
                ),

                @Index(
                        name = "idx_properties_type",
                        columnList = "property_type_id"
                ),

                @Index(
                        name = "idx_properties_transaction",
                        columnList = "transaction_type"
                ),

                @Index(
                        name = "idx_properties_status",
                        columnList = "status"
                ),

                @Index(
                        name = "idx_properties_price",
                        columnList = "price"
                ),

                @Index(
                        name = "idx_properties_area",
                        columnList = "area"
                ),

                @Index(
                        name = "idx_properties_bedrooms",
                        columnList = "bedrooms"
                ),

                @Index(
                        name = "idx_properties_featured",
                        columnList = "featured"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Property {

    // =====================================================
    // ID
    // =====================================================

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;


    // =====================================================
    // MÃ BẤT ĐỘNG SẢN
    // =====================================================

    @Column(
            nullable = false,
            unique = true,
            length = 50
    )
    private String code;


    // =====================================================
    // TIÊU ĐỀ
    // =====================================================

    @Column(
            nullable = false,
            length = 255
    )
    private String title;


    // =====================================================
    // SLUG
    // =====================================================

    @Column(
            nullable = false,
            unique = true,
            length = 255
    )
    private String slug;


    // =====================================================
    // DỰ ÁN
    //
    // Có thể NULL nếu tài sản không thuộc dự án.
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "project_id"
    )
    private Project project;


    // =====================================================
    // LOẠI BẤT ĐỘNG SẢN
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "property_type_id",
            nullable = false
    )
    private PropertyType propertyType;


    // =====================================================
    // LOẠI GIAO DỊCH
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "transaction_type",
            nullable = false,
            length = 20
    )
    private TransactionType transactionType;


    // =====================================================
    // ĐỊA CHỈ + TỌA ĐỘ
    //
    // Đây là vị trí riêng của chính Property.
    //
    // Không lấy phụ thuộc vào Project vì:
    // - Có Property không thuộc Project.
    // - Nhiều căn trong cùng Project vẫn có thể có
    //   vị trí / địa chỉ cụ thể khác nhau.
    // =====================================================

    @Column(
            length = 500
    )
    private String address;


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
    // GIÁ
    // =====================================================

    @Column(
            nullable = false,
            precision = 18,
            scale = 2
    )
    private BigDecimal price;


    @Column(
            nullable = false,
            length = 3
    )
    private String currency =
            "VND";


    @Column(
            name = "price_negotiable",
            nullable = false
    )
    private Boolean priceNegotiable =
            false;


    // =====================================================
    // DIỆN TÍCH
    // =====================================================

    @Column(
            precision = 10,
            scale = 2
    )
    private BigDecimal area;


    // =====================================================
    // PHÒNG + TẦNG
    // =====================================================

    private Integer bedrooms;


    private Integer bathrooms;


    private Integer floor;


    // =====================================================
    // HƯỚNG
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            length = 30
    )
    private Direction direction;


    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "balcony_direction",
            length = 30
    )
    private Direction balconyDirection;


    // =====================================================
    // VIEW
    //
    // Không dùng column tên "view"
    // vì VIEW là keyword trong SQL/MySQL.
    // =====================================================

    @Column(
            name = "property_view",
            length = 150
    )
    private String propertyView;


    // =====================================================
    // NỘI THẤT
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "furniture_status",
            length = 30
    )
    private FurnitureStatus furnitureStatus;


    // =====================================================
    // PHÁP LÝ
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "legal_status",
            length = 50
    )
    private LegalStatus legalStatus;


    // =====================================================
    // TRẠNG THÁI BẤT ĐỘNG SẢN
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            nullable = false,
            length = 30
    )
    private PropertyStatus status =
            PropertyStatus.AVAILABLE;


    // =====================================================
    // MÔ TẢ
    // =====================================================

    @Column(
            columnDefinition = "TEXT"
    )
    private String description;


    // =====================================================
    // NỔI BẬT
    // =====================================================

    @Column(
            nullable = false
    )
    private Boolean featured =
            false;


    // =====================================================
    // XÁC MINH
    // =====================================================

    @Column(
            nullable = false
    )
    private Boolean verified =
            false;


    @Column(
            name = "verified_at"
    )
    private LocalDateTime verifiedAt;


    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "verified_by"
    )
    private User verifiedBy;


    // =====================================================
    // AGENT PHỤ TRÁCH
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "assigned_agent_id"
    )
    private User assignedAgent;


    // =====================================================
    // NGƯỜI TẠO
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "created_by"
    )
    private User createdBy;


    // =====================================================
    // TIỆN ÍCH
    //
    // property_amenities
    // =====================================================

    @ManyToMany(
            fetch = FetchType.LAZY
    )
    @JoinTable(
            name = "property_amenities",

            joinColumns = @JoinColumn(
                    name = "property_id"
            ),

            inverseJoinColumns = @JoinColumn(
                    name = "amenity_id"
            ),

            uniqueConstraints = {

                    @UniqueConstraint(
                            name = "uk_property_amenity",
                            columnNames = {
                                    "property_id",
                                    "amenity_id"
                            }
                    )
            }
    )
    private Set<Amenity> amenities =
            new HashSet<>();


    // =====================================================
    // THỜI GIAN ĐĂNG
    // =====================================================

    @Column(
            name = "published_at"
    )
    private LocalDateTime publishedAt;


    // =====================================================
    // THỜI GIAN TẠO
    // =====================================================

    @CreationTimestamp
    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;


    // =====================================================
    // THỜI GIAN CẬP NHẬT
    // =====================================================

    @UpdateTimestamp
    @Column(
            name = "updated_at"
    )
    private LocalDateTime updatedAt;


    // =====================================================
    // SOFT DELETE
    //
    // NULL     = chưa xóa
    // có giá trị = đã xóa
    // =====================================================

    @Column(
            name = "deleted_at"
    )
    private LocalDateTime deletedAt;
}