package com.gdbds.backend.specification;

import com.gdbds.backend.dto.request.PropertySearchRequest;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.enums.PropertyStatus;

import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;

import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;

public final class PropertySpecification {

    private PropertySpecification() {
    }

    private static final Set<PropertyStatus>
            PUBLIC_STATUSES =
            Set.of(
                    PropertyStatus.AVAILABLE,
                    PropertyStatus.RESERVED
            );

    // =====================================================
    // PUBLIC SEARCH
    // =====================================================

    public static Specification<Property> publicSearch(
            PropertySearchRequest request
    ) {

        return (root, query, cb) -> {

            List<Predicate> predicates =
                    new ArrayList<>();

            // Không lấy property đã soft delete
            predicates.add(
                    cb.isNull(
                            root.get("deletedAt")
                    )
            );

            // Public chỉ xem AVAILABLE / RESERVED
            predicates.add(
                    root.get("status")
                            .in(PUBLIC_STATUSES)
            );

            // =================================================
            // KEYWORD
            // =================================================

            if (
                    request.getKeyword() != null
                            && !request
                            .getKeyword()
                            .isBlank()
            ) {

                String keyword =
                        "%"
                                + request
                                .getKeyword()
                                .trim()
                                .toLowerCase(
                                        Locale.ROOT
                                )
                                + "%";

                Join<Property, Project>
                        projectJoin =
                        root.join(
                                "project",
                                JoinType.LEFT
                        );

                Predicate titleLike =
                        cb.like(
                                cb.lower(
                                        root.get("title")
                                ),
                                keyword
                        );

                Predicate codeLike =
                        cb.like(
                                cb.lower(
                                        root.get("code")
                                ),
                                keyword
                        );

                Predicate projectLike =
                        cb.like(
                                cb.lower(
                                        projectJoin.get("name")
                                ),
                                keyword
                        );

                predicates.add(
                        cb.or(
                                titleLike,
                                codeLike,
                                projectLike
                        )
                );
            }

            // =================================================
            // TRANSACTION TYPE
            // =================================================

            if (
                    request.getTransactionType()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get(
                                        "transactionType"
                                ),
                                request
                                        .getTransactionType()
                        )
                );
            }

            // =================================================
            // PROJECT
            // =================================================

            if (
                    request.getProjectId()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get("project")
                                        .get("id"),
                                request.getProjectId()
                        )
                );
            }

            // =================================================
            // PROPERTY TYPE
            // =================================================

            if (
                    request.getPropertyTypeId()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get("propertyType")
                                        .get("id"),
                                request
                                        .getPropertyTypeId()
                        )
                );
            }

            // =================================================
            // PRICE
            // =================================================

            if (
                    request.getMinPrice()
                            != null
            ) {

                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.get("price"),
                                request.getMinPrice()
                        )
                );
            }

            if (
                    request.getMaxPrice()
                            != null
            ) {

                predicates.add(
                        cb.lessThanOrEqualTo(
                                root.get("price"),
                                request.getMaxPrice()
                        )
                );
            }

            // =================================================
            // AREA
            // =================================================

            if (
                    request.getMinArea()
                            != null
            ) {

                predicates.add(
                        cb.greaterThanOrEqualTo(
                                root.get("area"),
                                request.getMinArea()
                        )
                );
            }

            if (
                    request.getMaxArea()
                            != null
            ) {

                predicates.add(
                        cb.lessThanOrEqualTo(
                                root.get("area"),
                                request.getMaxArea()
                        )
                );
            }

            // =================================================
            // BEDROOMS
            // =================================================

            if (
                    request.getBedrooms()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get("bedrooms"),
                                request.getBedrooms()
                        )
                );
            }

            // =================================================
            // BATHROOMS
            // =================================================

            if (
                    request.getBathrooms()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get("bathrooms"),
                                request.getBathrooms()
                        )
                );
            }

            // =================================================
            // DIRECTION
            // =================================================

            if (
                    request.getDirection()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get("direction"),
                                request.getDirection()
                        )
                );
            }

            // =================================================
            // FURNITURE
            // =================================================

            if (
                    request.getFurnitureStatus()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get(
                                        "furnitureStatus"
                                ),
                                request
                                        .getFurnitureStatus()
                        )
                );
            }

            // =================================================
            // LEGAL
            // =================================================

            if (
                    request.getLegalStatus()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get(
                                        "legalStatus"
                                ),
                                request.getLegalStatus()
                        )
                );
            }

            // =================================================
            // FEATURED
            // =================================================

            if (
                    request.getFeatured()
                            != null
            ) {

                predicates.add(
                        cb.equal(
                                root.get("featured"),
                                request.getFeatured()
                        )
                );
            }

            return cb.and(
                    predicates.toArray(
                            Predicate[]::new
                    )
            );
        };
    }

    // =====================================================
    // SIMILAR PROPERTY
    // =====================================================

    public static Specification<Property> similarTo(
            Property source
    ) {

        return (root, query, cb) -> {

            List<Predicate> basePredicates =
                    new ArrayList<>();

            basePredicates.add(
                    cb.isNull(
                            root.get("deletedAt")
                    )
            );

            basePredicates.add(
                    root.get("status")
                            .in(PUBLIC_STATUSES)
            );

            // Không lấy chính property hiện tại
            basePredicates.add(
                    cb.notEqual(
                            root.get("id"),
                            source.getId()
                    )
            );

            List<Predicate>
                    similarityPredicates =
                    new ArrayList<>();

            // Cùng Project
            if (
                    source.getProject()
                            != null
            ) {

                similarityPredicates.add(
                        cb.equal(
                                root.get("project")
                                        .get("id"),
                                source
                                        .getProject()
                                        .getId()
                        )
                );
            }

            // Cùng PropertyType
            if (
                    source.getPropertyType()
                            != null
            ) {

                similarityPredicates.add(
                        cb.equal(
                                root.get("propertyType")
                                        .get("id"),
                                source
                                        .getPropertyType()
                                        .getId()
                        )
                );
            }

            // Cùng số phòng ngủ
            if (
                    source.getBedrooms()
                            != null
            ) {

                similarityPredicates.add(
                        cb.equal(
                                root.get("bedrooms"),
                                source.getBedrooms()
                        )
                );
            }

            // Giá nằm trong khoảng +-20%
            if (
                    source.getPrice() != null
                            && source
                            .getPrice()
                            .compareTo(
                                    BigDecimal.ZERO
                            ) > 0
            ) {

                BigDecimal minPrice =
                        source
                                .getPrice()
                                .multiply(
                                        new BigDecimal(
                                                "0.80"
                                        )
                                );

                BigDecimal maxPrice =
                        source
                                .getPrice()
                                .multiply(
                                        new BigDecimal(
                                                "1.20"
                                        )
                                );

                similarityPredicates.add(
                        cb.between(
                                root.get("price"),
                                minPrice,
                                maxPrice
                        )
                );
            }

            // Trường hợp gần như không thể xảy ra,
            // nhưng để code an toàn
            if (
                    similarityPredicates.isEmpty()
            ) {

                return cb.and(
                        basePredicates.toArray(
                                Predicate[]::new
                        )
                );
            }

            Predicate similarCondition =
                    cb.or(
                            similarityPredicates
                                    .toArray(
                                            Predicate[]::new
                                    )
                    );

            basePredicates.add(
                    similarCondition
            );

            return cb.and(
                    basePredicates.toArray(
                            Predicate[]::new
                    )
            );
        };
    }
}