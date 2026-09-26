package com.gdbds.backend.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.ForeignKey;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Table(
        name = "consignment_images",
        indexes = {

                @Index(
                        name = "idx_consignment_images_consignment",
                        columnList = "consignment_id"
                ),

                @Index(
                        name = "idx_consignment_images_sort",
                        columnList = "consignment_id,sort_order"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ConsignmentImage {

    // =====================================================
    // ID
    // =====================================================

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;


    // =====================================================
    // CONSIGNMENT
    // =====================================================

    @ManyToOne(
            fetch = FetchType.LAZY,
            optional = false
    )
    @JoinColumn(
            name = "consignment_id",
            nullable = false,
            foreignKey = @ForeignKey(
                    name = "fk_consignment_images_consignment"
            )
    )
    private Consignment consignment;


    // =====================================================
    // IMAGE URL
    // =====================================================

    @Column(
            name = "image_url",
            nullable = false,
            length = 500
    )
    private String imageUrl;


    // =====================================================
    // ALT TEXT
    // =====================================================

    @Column(
            name = "alt_text",
            length = 255
    )
    private String altText;


    // =====================================================
    // SORT ORDER
    // =====================================================

    @Column(
            name = "sort_order",
            nullable = false
    )
    @Builder.Default
    private Integer sortOrder = 0;


    // =====================================================
    // CREATED AT
    // =====================================================

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;


    // =====================================================
    // AUTO CREATED AT
    // =====================================================

    @PrePersist
    protected void onCreate() {

        this.createdAt =
                LocalDateTime.now();
    }
}