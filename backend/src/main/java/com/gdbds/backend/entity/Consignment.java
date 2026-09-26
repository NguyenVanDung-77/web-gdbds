package com.gdbds.backend.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Table(
        name = "consignments",
        indexes = {

                @Index(
                        name = "idx_consignments_status",
                        columnList = "status"
                ),

                @Index(
                        name = "idx_consignments_project",
                        columnList = "project_id"
                ),

                @Index(
                        name = "idx_consignments_agent",
                        columnList = "assigned_agent_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Consignment {

    // =====================================================
    // ID
    // =====================================================

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;


    // =====================================================
    // THÔNG TIN NGƯỜI KÝ GỬI
    // =====================================================

    @Column(
            name = "full_name",
            nullable = false,
            length = 150
    )
    private String fullName;


    @Column(
            nullable = false,
            length = 20
    )
    private String phone;


    @Column(
            length = 150
    )
    private String email;


    // =====================================================
    // THÔNG TIN CƠ BẢN CỦA BẤT ĐỘNG SẢN
    // =====================================================

    @Column(
            nullable = false,
            length = 255
    )
    private String title;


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
    // LOẠI BẤT ĐỘNG SẢN
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "property_type_id"
    )
    private PropertyType propertyType;


    // =====================================================
    // DỰ ÁN
    //
    // Có thể NULL vì nhà riêng / đất riêng
    // không nhất thiết thuộc dự án.
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "project_id"
    )
    private Project project;


    // =====================================================
    // ĐỊA CHỈ + TỌA ĐỘ
    // =====================================================

    @Column(
            length = 500
    )
    private String address;


    /*
     * USER lấy tọa độ từ Google Maps
     * rồi nhập vào form ký gửi.
     */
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
            name = "expected_price",
            precision = 18,
            scale = 2
    )
    private BigDecimal expectedPrice;


    /*
     * true  = Có thương lượng
     * false = Không thương lượng
     *
     * Việc bắt buộc USER chọn sẽ được xử lý
     * trong ConsignmentCreateRequest.
     */
    @Column(
            name = "price_negotiable"
    )
    private Boolean priceNegotiable;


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
    // VIEW BẤT ĐỘNG SẢN
    //
    // Ví dụ:
    // - Biển
    // - Thành phố
    // - Hồ bơi
    // - Công viên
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
    // TRẠNG THÁI CỦA BẤT ĐỘNG SẢN
    //
    // KHÁC với ConsignmentStatus.
    //
    // ConsignmentStatus:
    // NEW / CONTACTED / VERIFIED / CONVERTED / REJECTED
    //
    // PropertyStatus:
    // AVAILABLE / RESERVED / SOLD / RENTED / HIDDEN
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "property_status",
            length = 30
    )
    private PropertyStatus propertyStatus;


    // =====================================================
    // MÔ TẢ
    // =====================================================

    @Column(
            columnDefinition = "TEXT"
    )
    private String description;


    // =====================================================
    // TIỆN ÍCH
    //
    // Dùng chung bảng amenities hiện có của hệ thống.
    //
    // Không cascade REMOVE để tránh xóa Amenity dùng
    // chung cho những Property / Project khác.
    // =====================================================

    @ManyToMany(
            fetch = FetchType.LAZY
    )
    @JoinTable(
            name = "consignment_amenities",

            joinColumns = @JoinColumn(
                    name = "consignment_id",
                    foreignKey = @ForeignKey(
                            name = "fk_consignment_amenities_consignment"
                    )
            ),

            inverseJoinColumns = @JoinColumn(
                    name = "amenity_id",
                    foreignKey = @ForeignKey(
                            name = "fk_consignment_amenities_amenity"
                    )
            )
    )
    private Set<Amenity> amenities =
            new HashSet<>();


    // =====================================================
    // TRẠNG THÁI XỬ LÝ HỒ SƠ KÝ GỬI
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            nullable = false,
            length = 30
    )
    private ConsignmentStatus status =
            ConsignmentStatus.NEW;


    // =====================================================
    // AGENT TIẾP NHẬN
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "assigned_agent_id"
    )
    private User assignedAgent;


    @Column(
            name = "claimed_at"
    )
    private LocalDateTime claimedAt;


    @Column(
            name = "completed_at"
    )
    private LocalDateTime completedAt;


    // =====================================================
    // PROPERTY ĐƯỢC TẠO SAU KHI AGENT PUBLISH
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "converted_property_id",
            foreignKey = @ForeignKey(
                    name = "fk_consignments_converted_property"
            )
    )
    private Property convertedProperty;


    // =====================================================
    // USER ĐÃ GỬI HỒ SƠ
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "submitted_by_user_id"
    )
    private User submittedBy;


    // =====================================================
    // HÌNH ẢNH KÝ GỬI
    // =====================================================

    @OneToMany(
            mappedBy = "consignment",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy(
            "sortOrder ASC, id ASC"
    )
    private List<ConsignmentImage> images =
            new ArrayList<>();


    // =====================================================
    // THỜI GIAN
    // =====================================================

    @CreationTimestamp
    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;


    @UpdateTimestamp
    @Column(
            name = "updated_at"
    )
    private LocalDateTime updatedAt;
}