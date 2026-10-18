
package com.gdbds.backend.specification;

import com.gdbds.backend.dto.request.PropertySearchRequest;
import com.gdbds.backend.entity.Amenity;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import jakarta.persistence.criteria.Root;
import jakarta.persistence.criteria.Subquery;

import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public final class PropertySpecification {

    private PropertySpecification() {
    }

    private static final Set<PropertyStatus> PUBLIC_STATUSES =
            Set.of(
                    PropertyStatus.AVAILABLE,
                    PropertyStatus.RESERVED
            );

    // =====================================================
    // PUBLIC SEARCH
    // Tim kiem bat dong san cho User
    // =====================================================

    public static Specification<Property> publicSearch(
            PropertySearchRequest request
    ) {
        return (root, query, cb) -> {

            List<Predicate> predicates = new ArrayList<>();

            // Khong lay BDS da xoa mem
            predicates.add(
                    cb.isNull(root.get("deletedAt"))
            );

            // Chi hien thi BDS duoc phep cong khai
            predicates.add(
                    root.get("status").in(PUBLIC_STATUSES)
            );

            // =============================================
            // 1. TIM KIEM TU KHOA
            // =============================================

            if (hasText(request.getKeyword())) {

                Join<Property, Project> projectJoin =
                        root.join(
                                "project",
                                JoinType.LEFT
                        );

                String keyword = request.getKeyword();

                predicates.add(
                        cb.or(
                                contains(
                                        cb,
                                        root.get("title"),
                                        keyword
                                ),
                                contains(
                                        cb,
                                        root.get("code"),
                                        keyword
                                ),
                                contains(
                                        cb,
                                        root.get("address"),
                                        keyword
                                ),
                                contains(
                                        cb,
                                        projectJoin.get("name"),
                                        keyword
                                )
                        )
                );
            }

            // =============================================
            // 2. LOAI GIAO DICH
            // SALE = Ban
            // RENT = Thue
            // =============================================

            TransactionType transactionType =
                    request.getTransactionType();

            if (transactionType != null) {
                predicates.add(
                        cb.equal(
                                root.get("transactionType"),
                                transactionType
                        )
                );
            }

            // =============================================
            // 3. DU AN
            // =============================================

            if (request.getProjectId() != null) {
                predicates.add(
                        cb.equal(
                                root.get("project").get("id"),
                                request.getProjectId()
                        )
                );
            }

            // =============================================
            // 4. LOAI BAT DONG SAN
            // =============================================

            if (request.getPropertyTypeId() != null) {
                predicates.add(
                        cb.equal(
                                root.get("propertyType").get("id"),
                                request.getPropertyTypeId()
                        )
                );
            }

            // =============================================
            // 5. DIA CHI
            // =============================================

            if (hasText(request.getAddressKeyword())) {
                predicates.add(
                        contains(
                                cb,
                                root.get("address"),
                                request.getAddressKeyword()
                        )
                );
            }

            // =============================================
            // 6. GIA BAN / GIA THUE
            // =============================================

            if (request.getMinPrice() != null) {
                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.<BigDecimal>get("price"),
                                request.getMinPrice()
                        )
                );
            }

            if (request.getMaxPrice() != null) {
                predicates.add(
                        cb.lessThanOrEqualTo(
                                root.<BigDecimal>get("price"),
                                request.getMaxPrice()
                        )
                );
            }

            if (request.getPriceNegotiable() != null) {
                predicates.add(
                        cb.equal(
                                root.get("priceNegotiable"),
                                request.getPriceNegotiable()
                        )
                );
            }

            // =============================================
            // 7. DIEN TICH
            // =============================================

            if (request.getMinArea() != null) {
                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.<BigDecimal>get("area"),
                                request.getMinArea()
                        )
                );
            }

            if (request.getMaxArea() != null) {
                predicates.add(
                        cb.lessThanOrEqualTo(
                                root.<BigDecimal>get("area"),
                                request.getMaxArea()
                        )
                );
            }

            // =============================================
            // 8. SO PHONG NGU
            // =============================================

            if (request.getBedrooms() != null) {
                predicates.add(
                        cb.equal(
                                root.get("bedrooms"),
                                request.getBedrooms()
                        )
                );
            }

            // =============================================
            // 9. SO PHONG TAM / WC
            // =============================================

            if (request.getBathrooms() != null) {
                predicates.add(
                        cb.equal(
                                root.get("bathrooms"),
                                request.getBathrooms()
                        )
                );
            }

            // =============================================
            // 10. SO TANG
            // =============================================

            if (request.getFloor() != null) {
                predicates.add(
                        cb.equal(
                                root.get("floor"),
                                String.valueOf(request.getFloor())
                        )
                );
            }

            // =============================================
            // 11. HUONG BAT DONG SAN
            // =============================================

            if (request.getDirection() != null) {
                predicates.add(
                        cb.equal(
                                root.get("direction"),
                                request.getDirection()
                        )
                );
            }

            // =============================================
            // 12. HUONG BAN CONG
            // =============================================

            if (request.getBalconyDirection() != null) {
                predicates.add(
                        cb.equal(
                                root.get("balconyDirection"),
                                request.getBalconyDirection()
                        )
                );
            }

            // =============================================
            // 13. TINH TRANG NOI THAT
            // =============================================

            if (request.getFurnitureStatus() != null) {
                predicates.add(
                        cb.equal(
                                root.get("furnitureStatus"),
                                request.getFurnitureStatus()
                        )
                );
            }

            // =============================================
            // 14. PHAP LY
            // =============================================

            if (request.getLegalStatus() != null) {
                predicates.add(
                        cb.equal(
                                root.get("legalStatus"),
                                request.getLegalStatus()
                        )
                );
            }

            // =============================================
            // 15. TIM THEO MO TA NOI THAT
            // =============================================

            if (hasText(request.getInteriorKeyword())) {
                predicates.add(
                        contains(
                                cb,
                                root.get("interiorDescription"),
                                request.getInteriorKeyword()
                        )
                );
            }

            // =============================================
            // 16. TRANG THAI BDS
            // =============================================

            if (request.getStatus() != null) {

                // Khong cho tim thay BDS an, da ban,
                // da cho thue hoac da xoa mem.
                if (!PUBLIC_STATUSES.contains(
                        request.getStatus()
                )) {
                    predicates.add(cb.disjunction());
                } else {
                    predicates.add(
                            cb.equal(
                                    root.get("status"),
                                    request.getStatus()
                            )
                    );
                }
            }

            // =============================================
            // 17. BAT DONG SAN NOI BAT
            // =============================================

            if (request.getFeatured() != null) {
                predicates.add(
                        cb.equal(
                                root.get("featured"),
                                request.getFeatured()
                        )
                );
            }

            // =============================================
            // 18. BAT DONG SAN DA XAC MINH
            // =============================================

            if (request.getVerified() != null) {
                predicates.add(
                        cb.equal(
                                root.get("verified"),
                                request.getVerified()
                        )
                );
            }

            // =============================================
            // 19. TAM NHIN / VIEW
            // =============================================

            if (hasText(request.getPropertyViewKeyword())) {
                predicates.add(
                        contains(
                                cb,
                                root.get("propertyView"),
                                request.getPropertyViewKeyword()
                        )
                );
            }

            // =============================================
            // 20. MO TA BAT DONG SAN
            // =============================================

            if (hasText(request.getDescriptionKeyword())) {
                predicates.add(
                        contains(
                                cb,
                                root.get("description"),
                                request.getDescriptionKeyword()
                        )
                );
            }

            // =============================================
            // 21. TIEN ICH
            // Dung EXISTS de khong trung ket qua va
            // khong anh huong phan trang.
            // =============================================

            if (request.getAmenityId() != null) {

                Subquery<Long> amenitySubquery =
                        query.subquery(Long.class);

                Root<Property> propertySubRoot =
                        amenitySubquery.from(Property.class);

                Join<Property, Amenity> amenityJoin =
                        propertySubRoot.join(
                                "amenities",
                                JoinType.INNER
                        );

                amenitySubquery
                        .select(
                                propertySubRoot.<Long>get("id")
                        )
                        .where(
                                cb.equal(
                                        propertySubRoot.get("id"),
                                        root.get("id")
                                ),
                                cb.equal(
                                        amenityJoin.get("id"),
                                        request.getAmenityId()
                                )
                        );

                predicates.add(
                        cb.exists(amenitySubquery)
                );
            }

            // =============================================
            // 22. TIEN ICH TRONG TOA NHA
            // =============================================

            if (hasText(
                    request.getBuildingAmenitiesKeyword()
            )) {
                predicates.add(
                        contains(
                                cb,
                                root.get("buildingAmenitiesText"),
                                request.getBuildingAmenitiesKeyword()
                        )
                );
            }

            // =============================================
            // 23. TIEN ICH NGOAI KHU
            // =============================================

            if (hasText(
                    request.getExternalAmenitiesKeyword()
            )) {
                predicates.add(
                        contains(
                                cb,
                                root.get("externalAmenitiesText"),
                                request.getExternalAmenitiesKeyword()
                        )
                );
            }

            // =============================================
            // 24. DIEU KIEN RIENG CHO THUE
            // =============================================

            if (transactionType == TransactionType.RENT) {

                // Tien coc toi thieu
                if (request.getMinDepositMonths() != null) {
                    predicates.add(
                            cb.greaterThanOrEqualTo(
                                    root.<Integer>get(
                                            "depositMonths"
                                    ),
                                    request.getMinDepositMonths()
                            )
                    );
                }

                // Tien coc toi da
                if (request.getMaxDepositMonths() != null) {
                    predicates.add(
                            cb.lessThanOrEqualTo(
                                    root.<Integer>get(
                                            "depositMonths"
                                    ),
                                    request.getMaxDepositMonths()
                            )
                    );
                }

                // Chu ky thanh toan
                if (request.getPaymentCycleMonths() != null) {
                    predicates.add(
                            cb.equal(
                                    root.get("paymentCycleMonths"),
                                    request.getPaymentCycleMonths()
                            )
                    );
                }

                // Chi phi hang thang / phat sinh
                if (hasText(
                        request.getMonthlyCostsKeyword()
                )) {
                    predicates.add(
                            contains(
                                    cb,
                                    root.get("monthlyCostsText"),
                                    request.getMonthlyCostsKeyword()
                            )
                    );
                }
            }

            // =============================================
            // 25. DIEU KIEN RIENG CHO BAN
            // =============================================

            if (transactionType == TransactionType.SALE) {

                // Hinh thuc sang nhuong
                if (request.getSaleTransferType() != null) {
                    predicates.add(
                            cb.equal(
                                    root.get("saleTransferType"),
                                    request.getSaleTransferType()
                            )
                    );
                }

                // Tinh trang su dung BDS
                if (request.getOccupancyStatus() != null) {
                    predicates.add(
                            cb.equal(
                                    root.get("occupancyStatus"),
                                    request.getOccupancyStatus()
                            )
                    );
                }

                // Phi sang nhuong
                if (hasText(
                        request.getTransferFeeKeyword()
                )) {
                    predicates.add(
                            contains(
                                    cb,
                                    root.get(
                                            "transferFeeDescription"
                                    ),
                                    request.getTransferFeeKeyword()
                            )
                    );
                }
            }

            // =============================================
            // KET HOP TAT CA DIEU KIEN TIM KIEM
            // =============================================

            return cb.and(
                    predicates.toArray(Predicate[]::new)
            );
        };
    }

    // =====================================================
    // HO TRO TIM KIEM TEXT
    // Khong phan biet chu hoa / chu thuong
    // =====================================================

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private static Predicate contains(
            CriteriaBuilder cb,
            Expression<String> field,
            String value
    ) {
        String keyword = value
                .trim()
                .toLowerCase(Locale.ROOT)
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");

        return cb.like(
                cb.lower(field),
                "%" + keyword + "%",
                '\\'
        );
    }

    // =====================================================
    // BAT DONG SAN TUONG TU
    // Giu chuc nang goi y BDS hien tai
    // =====================================================

    public static Specification<Property> similarTo(
            Property source
    ) {
        return (root, query, cb) -> {

            List<Predicate> basePredicates =
                    new ArrayList<>();

            // Khong lay BDS da xoa mem
            basePredicates.add(
                    cb.isNull(root.get("deletedAt"))
            );

            // Chi hien thi BDS cong khai
            basePredicates.add(
                    root.get("status").in(PUBLIC_STATUSES)
            );

            // Khong lay chinh BDS hien tai
            basePredicates.add(
                    cb.notEqual(
                            root.get("id"),
                            source.getId()
                    )
            );

            List<Predicate> similarityPredicates =
                    new ArrayList<>();

            // Cung du an
            if (source.getProject() != null) {
                similarityPredicates.add(
                        cb.equal(
                                root.get("project").get("id"),
                                source.getProject().getId()
                        )
                );
            }

            // Cung loai BDS
            if (source.getPropertyType() != null) {
                similarityPredicates.add(
                        cb.equal(
                                root.get("propertyType").get("id"),
                                source.getPropertyType().getId()
                        )
                );
            }

            // Cung so phong ngu
            if (source.getBedrooms() != null) {
                similarityPredicates.add(
                        cb.equal(
                                root.get("bedrooms"),
                                source.getBedrooms()
                        )
                );
            }

            // Gia chenh lech trong khoang 20%
            if (
                    source.getPrice() != null
                    && source.getPrice().compareTo(
                            BigDecimal.ZERO
                    ) > 0
            ) {
                BigDecimal minPrice =
                        source.getPrice().multiply(
                                new BigDecimal("0.80")
                        );

                BigDecimal maxPrice =
                        source.getPrice().multiply(
                                new BigDecimal("1.20")
                        );

                similarityPredicates.add(
                        cb.between(
                                root.get("price"),
                                minPrice,
                                maxPrice
                        )
                );
            }

            // Neu khong co tieu chi tuong tu,
            // chi ap dung dieu kien cong khai.
            if (similarityPredicates.isEmpty()) {
                return cb.and(
                        basePredicates.toArray(
                                Predicate[]::new
                        )
                );
            }

            // Chi can trung mot trong cac dieu kien
            Predicate similarCondition =
                    cb.or(
                            similarityPredicates.toArray(
                                    Predicate[]::new
                            )
                    );

            basePredicates.add(similarCondition);

            return cb.and(
                    basePredicates.toArray(
                            Predicate[]::new
                    )
            );
        };
    }
}
