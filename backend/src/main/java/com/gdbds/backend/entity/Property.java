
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
import com.gdbds.backend.enums.PropertyOccupancyStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.SaleTransferType;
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
    //
    // Vẫn giữ mã trong Backend để quản lý.
    // Frontend khách hàng sẽ không hiển thị mã.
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


    // =====================================================
    // GHI CHÚ GIÁ - TRƯỜNG MỚI
    //
    // Agent nhập nội dung text tự do.
    //
    // Áp dụng cho cả:
    // SALE - Bất động sản bán
    // RENT - Bất động sản cho thuê
    //
    // Ví dụ:
    // - Hợp đồng từ 6 tháng trở lên
    // - Ưu tiên khách thuê dài hạn
    // - Giá có thể thương lượng
    //
    // Hiển thị ngay phía trên giá ở trang chi tiết.
    //
    // Database:
    // price_note_text TEXT NULL
    // =====================================================

    @Column(
            name = "price_note_text",
            columnDefinition = "TEXT"
    )
    private String priceNoteText;


    // =====================================================
    // TIỀN TỆ
    // =====================================================

    @Column(
            nullable = false,
            length = 3
    )
    private String currency =
            "VND";


    // =====================================================
    // GIÁ THƯƠNG LƯỢNG
    // =====================================================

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


    // Cho phép nhập tầng bằng chữ hoặc số.
    // Ví dụ: 15, Tầng trệt, Tầng lửng, Penthouse.

    @Column(
            length = 100
    )
    private String floor;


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
    // MÔ TẢ NỘI THẤT
    //
    // Agent nhập nội dung chi tiết.
    // Dùng cho cả SALE và RENT.
    // =====================================================

    @Column(
            name = "interior_description",
            columnDefinition = "TEXT"
    )
    private String interiorDescription;


    // =====================================================
    // TIỆN ÍCH TRONG TÒA NHÀ
    //
    // Agent nhập text tự do.
    //
    // Ví dụ:
    // - Hồ bơi
    // - Phòng gym
    // - Bảo vệ 24/7
    // =====================================================

    @Column(
            name = "building_amenities_text",
            columnDefinition = "TEXT"
    )
    private String buildingAmenitiesText;


    // =====================================================
    // TIỆN ÍCH NGOẠI KHU
    //
    // Agent nhập text tự do.
    //
    // Ví dụ:
    // - Siêu thị
    // - Trường học
    // - Công viên
    // =====================================================

    @Column(
            name = "external_amenities_text",
            columnDefinition = "TEXT"
    )
    private String externalAmenitiesText;


    // =====================================================
    // THÔNG TIN CHO THUÊ
    //
    // Chỉ sử dụng khi:
    // transactionType = RENT
    // =====================================================

    // Số tháng cọc.
    //
    // Ví dụ:
    // 1 = cọc 1 tháng
    // 2 = cọc 2 tháng
    // 3 = cọc 3 tháng

    @Column(
            name = "deposit_months"
    )
    private Integer depositMonths;


    // Chu kỳ thanh toán theo tháng.
    //
    // Ví dụ:
    // 1 = 1 tháng/lần
    // 2 = 2 tháng/lần
    // 6 = 6 tháng/lần

    @Column(
            name = "payment_cycle_months"
    )
    private Integer paymentCycleMonths;


    // Các chi phí phát sinh do Agent tự nhập.
    //
    // Ví dụ:
    // Phí quản lý: 15.000đ/m²/tháng
    // Điện: 4.000đ/kWh
    // Nước: theo giá nhà nước
    // Wi-Fi: 200.000đ/tháng

    @Column(
            name = "monthly_costs_text",
            columnDefinition = "TEXT"
    )
    private String monthlyCostsText;


    // =====================================================
    // THÔNG TIN MUA BÁN / SANG NHƯỢNG
    //
    // Chỉ sử dụng khi:
    // transactionType = SALE
    // =====================================================

    // Hình thức sang nhượng:
    // BOOK_TRANSFER
    // SALE_CONTRACT_TRANSFER

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "sale_transfer_type",
            length = 50
    )
    private SaleTransferType saleTransferType;


    // =====================================================
    // NỘI DUNG PHÍ SANG NHƯỢNG CŨ
    //
    // Giữ lại để không ảnh hưởng dữ liệu hiện có.
    //
    // Ví dụ:
    // Bên mua: Lệ phí trước bạ.
    // Bên bán: Thuế thu nhập cá nhân.
    // Phí công chứng: Hai bên thỏa thuận.
    // =====================================================

    @Column(
            name = "transfer_fee_description",
            columnDefinition = "TEXT"
    )
    private String transferFeeDescription;


    // =====================================================
    // PHÍ SANG NHƯỢNG - BÊN MUA
    //
    // Agent nhập nội dung bằng text.
    // =====================================================

    @Column(
            name = "transfer_fee_buyer_text",
            columnDefinition = "TEXT"
    )
    private String transferFeeBuyerText;


    // =====================================================
    // PHÍ SANG NHƯỢNG - BÊN BÁN
    //
    // Agent nhập nội dung bằng text.
    // =====================================================

    @Column(
            name = "transfer_fee_seller_text",
            columnDefinition = "TEXT"
    )
    private String transferFeeSellerText;


    // =====================================================
    // TÌNH TRẠNG SỬ DỤNG CỦA CĂN
    //
    // VACANT
    // LONG_TERM_CONTRACT
    // BUSINESS
    // OCCUPIED
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "occupancy_status",
            length = 50
    )
    private PropertyOccupancyStatus occupancyStatus;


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
    //
    // Giữ nguyên trường này để quản lý hệ thống.
    //
    // AVAILABLE
    // RESERVED
    // SOLD
    // RENTED
    // HIDDEN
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
    // TÌNH TRẠNG BẤT ĐỘNG SẢN
    //
    // Agent nhập nội dung bằng text.
    //
    // Áp dụng cho cả:
    // SALE - Mua bán
    // RENT - Cho thuê
    //
    // Ví dụ:
    // - Nhà mới hoàn thiện
    // - Căn hộ đã qua sử dụng, còn mới
    // - Đã sửa chữa và sơn lại
    // - Bàn giao nguyên trạng
    //
    // Giữ riêng với PropertyStatus status
    // và PropertyOccupancyStatus occupancyStatus.
    //
    // Database:
    // property_condition_text TEXT NULL
    // =====================================================

    @Column(
            name = "property_condition_text",
            columnDefinition = "TEXT"
    )
    private String propertyConditionText;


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
    // NULL = chưa xóa
    // Có giá trị = đã xóa
    // =====================================================

    @Column(
            name = "deleted_at"
    )
    private LocalDateTime deletedAt;
}
