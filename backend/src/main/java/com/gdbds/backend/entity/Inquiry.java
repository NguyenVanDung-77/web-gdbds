package com.gdbds.backend.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import com.gdbds.backend.enums.InquiryStatus;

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
        name = "inquiries",
        indexes = {

                @Index(
                        name = "idx_inquiries_property",
                        columnList = "property_id"
                ),

                @Index(
                        name = "idx_inquiries_user",
                        columnList = "user_id"
                ),

                @Index(
                        name = "idx_inquiries_status",
                        columnList = "status"
                ),

                @Index(
                        name = "idx_inquiries_agent",
                        columnList = "assigned_agent_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Inquiry {

    // =====================================================
    // ID
    // =====================================================

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;


    // =====================================================
    // PROPERTY
    //
    // Bất động sản mà khách hàng đang quan tâm.
    //
    // Service sẽ bắt buộc Property phải tồn tại và
    // vẫn còn AVAILABLE / RESERVED phù hợp trước khi
    // cho phép tạo Inquiry.
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "property_id"
    )
    private Property property;


    // =====================================================
    // USER
    //
    // Có thể NULL để giữ khả năng hỗ trợ form public.
    // Nếu người dùng đã đăng nhập thì Service sẽ gắn
    // tài khoản User vào Inquiry.
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "user_id"
    )
    private User user;


    // =====================================================
    // CUSTOMER INFORMATION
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


    @Column(
            columnDefinition = "TEXT"
    )
    private String message;


    // =====================================================
    // WORKFLOW STATUS
    //
    // NEW
    //      User vừa gửi yêu cầu.
    //
    // CONTACTED
    //      Một Agent đã tiếp nhận và đang tư vấn.
    //
    // APPOINTMENT
    //      Có thể dùng sau nếu muốn đánh dấu đã hẹn khách.
    //
    // CLOSED
    //      Agent đã chốt giao bất động sản.
    //
    // CANCELLED
    //      Yêu cầu bị hủy / không tiếp tục.
    // =====================================================

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            nullable = false,
            length = 30
    )
    private InquiryStatus status =
            InquiryStatus.NEW;


    // =====================================================
    // ASSIGNED AGENT
    //
    // Agent đã nhận xử lý yêu cầu.
    //
    // Khi Agent A claim:
    //
    // assignedAgent = Agent A
    // status        = CONTACTED
    // claimedAt     = now
    //
    // Agent khác vẫn nhìn thấy nhưng không được xử lý.
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "assigned_agent_id"
    )
    private User assignedAgent;


    // =====================================================
    // CLAIMED TIME
    // =====================================================

    @Column(
            name = "claimed_at"
    )
    private LocalDateTime claimedAt;


    // =====================================================
    // COMPLETED TIME
    //
    // Khi Agent bấm "Đồng ý giao bất động sản":
    //
    // Inquiry.status = CLOSED
    // completedAt    = now
    //
    // Đồng thời:
    //
    // SALE -> Property.status = SOLD
    // RENT -> Property.status = RENTED
    // =====================================================

    @Column(
            name = "completed_at"
    )
    private LocalDateTime completedAt;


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
    @Column(
            name = "updated_at"
    )
    private LocalDateTime updatedAt;
}