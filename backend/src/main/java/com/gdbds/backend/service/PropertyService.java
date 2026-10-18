
package com.gdbds.backend.service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.PropertyRequest;
import com.gdbds.backend.dto.request.PropertySearchRequest;
import com.gdbds.backend.dto.response.AmenityResponse;
import com.gdbds.backend.dto.response.PageResponse;
import com.gdbds.backend.dto.response.ProjectSummaryResponse;
import com.gdbds.backend.dto.response.PropertyResponse;
import com.gdbds.backend.dto.response.PropertyTypeResponse;
import com.gdbds.backend.entity.Amenity;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.PropertyType;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.AmenityRepository;
import com.gdbds.backend.repository.ProjectRepository;
import com.gdbds.backend.repository.PropertyRepository;
import com.gdbds.backend.repository.PropertyTypeRepository;
import com.gdbds.backend.specification.PropertySpecification;


@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;

    private final ProjectRepository projectRepository;

    private final PropertyTypeRepository propertyTypeRepository;

    private final AmenityRepository amenityRepository;


    private static final Set<String> ALLOWED_SORT_FIELDS =
            Set.of(
                    "createdAt",
                    "publishedAt",
                    "price",
                    "area",
                    "bedrooms",
                    "bathrooms",
                    "title"
            );


    public PropertyService(
            PropertyRepository propertyRepository,
            ProjectRepository projectRepository,
            PropertyTypeRepository propertyTypeRepository,
            AmenityRepository amenityRepository
    ) {

        this.propertyRepository =
                propertyRepository;

        this.projectRepository =
                projectRepository;

        this.propertyTypeRepository =
                propertyTypeRepository;

        this.amenityRepository =
                amenityRepository;
    }


    // =====================================================
    // CREATE
    // =====================================================

    @Transactional
    public PropertyResponse create(
            PropertyRequest request
    ) {

        String code =
                normalizeCode(
                        request.code()
                );


        String slug =
                normalizeSlug(
                        request.slug()
                );


        if (
                propertyRepository
                        .existsByCode(
                                code
                        )
        ) {

            throw new DuplicateResourceException(
                    "Mã bất động sản đã tồn tại: "
                            + code
            );
        }


        if (
                propertyRepository
                        .existsBySlug(
                                slug
                        )
        ) {

            throw new DuplicateResourceException(
                    "Slug bất động sản đã tồn tại: "
                            + slug
            );
        }


        Property property =
                new Property();


        property.setCode(
                code
        );


        property.setTitle(
                request
                        .title()
                        .trim()
        );


        property.setSlug(
                slug
        );


        // =================================================
        // PROJECT
        // =================================================

        property.setProject(
                resolveProject(
                        request.projectId()
                )
        );


        // =================================================
        // PROPERTY TYPE
        // =================================================

        property.setPropertyType(
                resolvePropertyType(
                        request.propertyTypeId()
                )
        );


        // =================================================
        // TRANSACTION
        // =================================================

        property.setTransactionType(
                request.transactionType()
        );


        // =================================================
        // ADDRESS + COORDINATES
        // =================================================

        property.setAddress(
                trimToNull(
                        request.address()
                )
        );


        property.setLatitude(
                request.latitude()
        );


        property.setLongitude(
                request.longitude()
        );


        // =================================================
        // PRICE
        // =================================================

        property.setPrice(
                request.price()
        );


        property.setCurrency(
                normalizeCurrency(
                        request.currency()
                )
        );


        
        property.setPriceNegotiable(false);



        // =================================================
        // AREA
        // =================================================

        property.setArea(
                request.area()
        );


        // =================================================
        // ROOMS
        // =================================================

        property.setBedrooms(
                request.bedrooms()
        );


        property.setBathrooms(
                request.bathrooms()
        );


        property.setFloor(
                request.floor()
        );


        // =================================================
        // DIRECTION
        // =================================================

        property.setDirection(
                request.direction()
        );


        property.setBalconyDirection(
                request.balconyDirection()
        );


        // =================================================
        // VIEW
        // =================================================

        property.setPropertyView(
                trimToNull(
                        request.propertyView()
                )
        );


        // =================================================
        // FURNITURE
        // =================================================

        property.setFurnitureStatus(
                request.furnitureStatus()
        );


        // =================================================
        // SALE / RENT EXTENDED INFORMATION
        // =================================================

        applyExtendedDetails(
                property,
                request
        );


        // =================================================
        // LEGAL
        // =================================================

        property.setLegalStatus(
                request.legalStatus()
        );


        // =================================================
        // STATUS
        // =================================================

        property.setStatus(
                request.status() != null
                        ? request.status()
                        : PropertyStatus.AVAILABLE
        );


        // =================================================
        // PROPERTY CONDITION TEXT
        // =================================================

        property.setPropertyConditionText(
                trimToNull(
                        request.propertyConditionText()
                )
        );


        // =================================================
        // DESCRIPTION
        // =================================================

        property.setDescription(
                trimToNull(
                        request.description()
                )
        );


        // =================================================
        // FEATURED
        // =================================================

        property.setFeatured(
                Boolean.TRUE.equals(
                        request.featured()
                )
        );


        // =================================================
        // AMENITIES
        // =================================================

        property.setAmenities(
                resolveAmenities(
                        request.amenityIds()
                )
        );


        // =================================================
        // PUBLISHED AT
        // =================================================

        property.setPublishedAt(
                LocalDateTime.now()
        );


        // =================================================
        // SAVE
        // =================================================

        Property saved =
                propertyRepository
                        .save(
                                property
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // AGENT / ADMIN LIST
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<PropertyResponse> getAllAdmin() {

        return propertyRepository
                .findAllByDeletedAtIsNullOrderByCreatedAtDesc()
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // =====================================================
    // AGENT / ADMIN DETAIL
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public PropertyResponse getById(
            Long id
    ) {

        return toResponse(
                findEntityById(
                        id
                )
        );
    }


    // =====================================================
    // PUBLIC LIST
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<PropertyResponse> getPublicList() {

        Set<PropertyStatus> publicStatuses =
                Set.of(
                        PropertyStatus.AVAILABLE,
                        PropertyStatus.RESERVED
                );


        return propertyRepository
                .findAllByDeletedAtIsNullAndStatusInOrderByCreatedAtDesc(
                        publicStatuses
                )
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // =====================================================
    // PUBLIC SEARCH
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public PageResponse<PropertyResponse> searchPublic(
            PropertySearchRequest request
    ) {

        validateSearchRequest(
                request
        );


        String sortBy =
                resolveSortBy(
                        request.getSortBy()
                );


        Sort.Direction direction =
                resolveSortDirection(
                        request.getSortDir()
                );


        Pageable pageable =
                PageRequest.of(
                        request.getPage(),
                        request.getSize(),

                        Sort.by(
                                direction,
                                sortBy
                        )
                );


        Page<Property> propertyPage =
                propertyRepository
                        .findAll(
                                PropertySpecification
                                        .publicSearch(
                                                request
                                        ),

                                pageable
                        );


        Page<PropertyResponse> responsePage =
                propertyPage
                        .map(
                                this::toResponse
                        );


        return PageResponse
                .from(
                        responsePage
                );
    }


    // =====================================================
    // VALIDATE SEARCH
    // =====================================================

    private void validateSearchRequest(
            PropertySearchRequest request
    ) {

        if (
                request.getMinPrice()
                        != null

                        &&

                request.getMaxPrice()
                        != null

                        &&

                request
                        .getMinPrice()
                        .compareTo(
                                request.getMaxPrice()
                        )
                        > 0
        ) {

            throw new BadRequestException(
                    "minPrice không được lớn hơn maxPrice"
            );
        }


        if (
                request.getMinArea()
                        != null

                        &&

                request.getMaxArea()
                        != null

                        &&

                request
                        .getMinArea()
                        .compareTo(
                                request.getMaxArea()
                        )
                        > 0
        ) {

            throw new BadRequestException(
                    "minArea không được lớn hơn maxArea"
            );
        }
    }


    // =====================================================
    // SORT BY
    // =====================================================

    private String resolveSortBy(
            String sortBy
    ) {

        if (
                sortBy == null
                        ||
                sortBy.isBlank()
        ) {

            return "createdAt";
        }


        String value =
                sortBy.trim();


        if (
                !ALLOWED_SORT_FIELDS
                        .contains(
                                value
                        )
        ) {

            throw new BadRequestException(
                    "Không hỗ trợ sắp xếp theo field: "
                            + value
            );
        }


        return value;
    }


    // =====================================================
    // SORT DIRECTION
    // =====================================================

    private Sort.Direction resolveSortDirection(
            String sortDir
    ) {

        if (
                sortDir == null
                        ||
                sortDir.isBlank()
        ) {

            return Sort.Direction.DESC;
        }


        if (
                sortDir.equalsIgnoreCase(
                        "asc"
                )
        ) {

            return Sort.Direction.ASC;
        }


        if (
                sortDir.equalsIgnoreCase(
                        "desc"
                )
        ) {

            return Sort.Direction.DESC;
        }


        throw new BadRequestException(
                "sortDir chỉ chấp nhận asc hoặc desc"
        );
    }


    // =====================================================
    // SIMILAR PROPERTIES
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<PropertyResponse> getSimilarBySlug(

            String slug,

            int limit

    ) {

        if (
                limit < 1
                        ||
                limit > 20
        ) {

            throw new BadRequestException(
                    "limit phải từ 1 đến 20"
            );
        }


        Set<PropertyStatus> publicStatuses =
                Set.of(
                        PropertyStatus.AVAILABLE,
                        PropertyStatus.RESERVED
                );


        Property source =
                propertyRepository
                        .findBySlugAndDeletedAtIsNullAndStatusIn(
                                normalizeSlug(
                                        slug
                                ),

                                publicStatuses
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy bất động sản có slug = "
                                                        + slug
                                        )
                        );


        Pageable pageable =
                PageRequest.of(
                        0,
                        limit,

                        Sort.by(
                                Sort.Direction.DESC,
                                "createdAt"
                        )
                );


        Page<Property> page =
                propertyRepository
                        .findAll(
                                PropertySpecification
                                        .similarTo(
                                                source
                                        ),

                                pageable
                        );


        return page
                .getContent()
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // =====================================================
    // PUBLIC DETAIL BY SLUG
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public PropertyResponse getPublicBySlug(
            String slug
    ) {

        Set<PropertyStatus> publicStatuses =
                Set.of(
                        PropertyStatus.AVAILABLE,
                        PropertyStatus.RESERVED
                );


        Property property =
                propertyRepository
                        .findBySlugAndDeletedAtIsNullAndStatusIn(
                                normalizeSlug(
                                        slug
                                ),

                                publicStatuses
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy bất động sản có slug = "
                                                        + slug
                                        )
                        );


        return toResponse(
                property
        );
    }


    // =====================================================
    // UPDATE
    // =====================================================

    @Transactional
    public PropertyResponse update(

            Long id,

            PropertyRequest request

    ) {

        Property property =
                findEntityById(
                        id
                );


        String code =
                normalizeCode(
                        request.code()
                );


        String slug =
                normalizeSlug(
                        request.slug()
                );


        if (
                propertyRepository
                        .existsByCodeAndIdNot(
                                code,
                                id
                        )
        ) {

            throw new DuplicateResourceException(
                    "Mã bất động sản đã tồn tại: "
                            + code
            );
        }


        if (
                propertyRepository
                        .existsBySlugAndIdNot(
                                slug,
                                id
                        )
        ) {

            throw new DuplicateResourceException(
                    "Slug bất động sản đã tồn tại: "
                            + slug
            );
        }


        property.setCode(
                code
        );


        property.setTitle(
                request
                        .title()
                        .trim()
        );


        property.setSlug(
                slug
        );


        // =================================================
        // PROJECT
        // =================================================

        property.setProject(
                resolveProject(
                        request.projectId()
                )
        );


        // =================================================
        // PROPERTY TYPE
        // =================================================

        property.setPropertyType(
                resolvePropertyType(
                        request.propertyTypeId()
                )
        );


        // =================================================
        // TRANSACTION
        // =================================================

        property.setTransactionType(
                request.transactionType()
        );


        // =================================================
        // ADDRESS + COORDINATES
        // =================================================

        property.setAddress(
                trimToNull(
                        request.address()
                )
        );


        property.setLatitude(
                request.latitude()
        );


        property.setLongitude(
                request.longitude()
        );


        // =================================================
        // PRICE
        // =================================================

        property.setPrice(
                request.price()
        );


        property.setCurrency(
                normalizeCurrency(
                        request.currency()
                )
        );


        property.setPriceNegotiable(
                Boolean.TRUE.equals(
                        request.priceNegotiable()
                )
        );


        // =================================================
        // AREA
        // =================================================

        property.setArea(
                request.area()
        );


        // =================================================
        // ROOMS
        // =================================================

        property.setBedrooms(
                request.bedrooms()
        );


        property.setBathrooms(
                request.bathrooms()
        );


        property.setFloor(
                request.floor()
        );


        // =================================================
        // DIRECTION
        // =================================================

        property.setDirection(
                request.direction()
        );


        property.setBalconyDirection(
                request.balconyDirection()
        );


        // =================================================
        // VIEW
        // =================================================

        property.setPropertyView(
                trimToNull(
                        request.propertyView()
                )
        );


        // =================================================
        // FURNITURE
        // =================================================

        property.setFurnitureStatus(
                request.furnitureStatus()
        );


        // =================================================
        // SALE / RENT EXTENDED INFORMATION
        // =================================================

        applyExtendedDetails(
                property,
                request
        );


        // =================================================
        // LEGAL
        // =================================================

        property.setLegalStatus(
                request.legalStatus()
        );


        // =================================================
        // STATUS
        // =================================================

        if (
                request.status()
                        != null
        ) {

            property.setStatus(
                    request.status()
            );
        }


        // =================================================
        // PROPERTY CONDITION TEXT
        // =================================================

        property.setPropertyConditionText(
                trimToNull(
                        request.propertyConditionText()
                )
        );


        // =================================================
        // DESCRIPTION
        // =================================================

        property.setDescription(
                trimToNull(
                        request.description()
                )
        );


        // =================================================
        // FEATURED
        // =================================================

        property.setFeatured(
                Boolean.TRUE.equals(
                        request.featured()
                )
        );


        // =================================================
        // AMENITIES
        // =================================================

        property.setAmenities(
                resolveAmenities(
                        request.amenityIds()
                )
        );


        // =================================================
        // SAVE
        // =================================================

        Property saved =
                propertyRepository
                        .save(
                                property
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // SOFT DELETE
    // =====================================================

    @Transactional
    public void softDelete(
            Long id
    ) {

        Property property =
                findEntityById(
                        id
                );


        property.setStatus(
                PropertyStatus.HIDDEN
        );


        property.setDeletedAt(
                LocalDateTime.now()
        );


        propertyRepository
                .save(
                        property
                );
    }


    // =====================================================
    // FIND ENTITY
    // =====================================================

    private Property findEntityById(
            Long id
    ) {

        Property property =
                propertyRepository
                        .findById(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy bất động sản có id = "
                                                        + id
                                        )
                        );


        if (
                property.getDeletedAt()
                        != null
        ) {

            throw new ResourceNotFoundException(
                    "Bất động sản đã bị xóa hoặc không tồn tại"
            );
        }


        return property;
    }


    // =====================================================
    // PROJECT
    // =====================================================

    private Project resolveProject(
            Long projectId
    ) {

        if (
                projectId == null
        ) {

            return null;
        }


        return projectRepository
                .findById(
                        projectId
                )
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy dự án có id = "
                                                + projectId
                                )
                );
    }


    // =====================================================
    // PROPERTY TYPE
    // =====================================================

    private PropertyType resolvePropertyType(
            Long propertyTypeId
    ) {

        return propertyTypeRepository
                .findById(
                        propertyTypeId
                )
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy loại bất động sản có id = "
                                                + propertyTypeId
                                )
                );
    }


    // =====================================================
    // AMENITIES
    // =====================================================

    private Set<Amenity> resolveAmenities(
            Set<Long> amenityIds
    ) {

        if (
                amenityIds == null
                        ||
                amenityIds.isEmpty()
        ) {

            return new HashSet<>();
        }


        List<Amenity> amenities =
                amenityRepository
                        .findAllById(
                                amenityIds
                        );


        if (
                amenities.size()
                        != amenityIds.size()
        ) {

            Set<Long> foundIds =
                    amenities
                            .stream()
                            .map(
                                    Amenity::getId
                            )
                            .collect(
                                    java.util.stream.Collectors
                                            .toSet()
                            );


            Set<Long> missingIds =
                    new HashSet<>(
                            amenityIds
                    );


            missingIds.removeAll(
                    foundIds
            );


            throw new ResourceNotFoundException(
                    "Không tìm thấy tiện ích có id: "
                            + missingIds
            );
        }


        return new HashSet<>(
                amenities
        );
    }


    // =====================================================
    // ENTITY -> RESPONSE
    // =====================================================

    private PropertyResponse toResponse(
            Property property
    ) {

        // =================================================
        // PROJECT
        // =================================================

        ProjectSummaryResponse projectResponse =
                null;


        if (
                property.getProject()
                        != null
        ) {

            Project project =
                    property.getProject();


            projectResponse =
                    new ProjectSummaryResponse(

                            project.getId(),

                            project.getName(),

                            project.getSlug(),

                            project.getProjectCode(),

                            project.getAddress()
                    );
        }


        // =================================================
        // PROPERTY TYPE
        // =================================================

        PropertyType propertyType =
                property.getPropertyType();


        PropertyTypeResponse propertyTypeResponse =
                new PropertyTypeResponse(

                        propertyType.getId(),

                        propertyType.getName(),

                        propertyType.getSlug(),

                        propertyType.getStatus()
                );


        // =================================================
        // AMENITIES
        // =================================================

        List<AmenityResponse> amenities =
                property
                        .getAmenities()
                        .stream()
                        .sorted(
                                Comparator.comparing(
                                        Amenity::getName
                                )
                        )
                        .map(
                                amenity ->
                                        new AmenityResponse(

                                                amenity.getId(),

                                                amenity.getName(),

                                                amenity.getSlug(),

                                                amenity.getIcon(),

                                                amenity.getStatus()
                                        )
                        )
                        .toList();


        // =================================================
        // RESPONSE
        // =================================================

        return new PropertyResponse(

                // ID
                property.getId(),


                // CODE
                property.getCode(),


                // TITLE
                property.getTitle(),


                // SLUG
                property.getSlug(),


                // PROJECT
                projectResponse,


                // PROPERTY TYPE
                propertyTypeResponse,


                // TRANSACTION
                property.getTransactionType(),


                // ADDRESS
                property.getAddress(),


                // LATITUDE
                property.getLatitude(),


                // LONGITUDE
                property.getLongitude(),


                // PRICE
                property.getPrice(),


                // CURRENCY
                property.getCurrency(),


                // NEGOTIABLE
                property.getPriceNegotiable(),


                // AREA
                property.getArea(),


                // BEDROOMS
                property.getBedrooms(),


                // BATHROOMS
                property.getBathrooms(),


                // FLOOR
                property.getFloor(),


                // DIRECTION
                property.getDirection(),


                // BALCONY DIRECTION
                property.getBalconyDirection(),


                // VIEW
                property.getPropertyView(),


                // FURNITURE
                property.getFurnitureStatus(),


                // INTERIOR DESCRIPTION
                property.getInteriorDescription(),


                // BUILDING AMENITIES TEXT
                property.getBuildingAmenitiesText(),


                // EXTERNAL AMENITIES TEXT
                property.getExternalAmenitiesText(),


                // DEPOSIT MONTHS
                property.getDepositMonths(),


                // PAYMENT CYCLE
                property.getPaymentCycleMonths(),


                // MONTHLY COSTS
                property.getMonthlyCostsText(),


                // SALE TRANSFER TYPE
                property.getSaleTransferType(),


                
                // TRANSFER FEE DESCRIPTION
                property.getTransferFeeDescription(),


                // TRANSFER FEE - BUYER
                property.getTransferFeeBuyerText(),


                // TRANSFER FEE - SELLER
                property.getTransferFeeSellerText(),



                // OCCUPANCY STATUS
                property.getOccupancyStatus(),


                // LEGAL
                property.getLegalStatus(),


                // STATUS
                property.getStatus(),


                // PROPERTY CONDITION TEXT
                property.getPropertyConditionText(),


                // VERIFIED
                property.getVerified(),


                // DESCRIPTION
                property.getDescription(),


                // FEATURED
                property.getFeatured(),


                // AMENITIES
                amenities,


                // PUBLISHED AT
                property.getPublishedAt(),


                // CREATED AT
                property.getCreatedAt(),


                // UPDATED AT
                property.getUpdatedAt()
        );
    }


    // =====================================================
    // SALE / RENT EXTENDED DETAILS
    // =====================================================

    private void applyExtendedDetails(

            Property property,

            PropertyRequest request

    ) {

        // =================================================
        // DỮ LIỆU CHUNG CHO SALE VÀ RENT
        // =================================================

        property.setInteriorDescription(
                trimToNull(
                        request.interiorDescription()
                )
        );


        property.setBuildingAmenitiesText(
                trimToNull(
                        request.buildingAmenitiesText()
                )
        );


        property.setExternalAmenitiesText(
                trimToNull(
                        request.externalAmenitiesText()
                )
        );


        // =================================================
        // RENT
        // =================================================

        if (
                request.transactionType()
                        == TransactionType.RENT
        ) {

            property.setDepositMonths(
                    request.depositMonths()
            );


            property.setPaymentCycleMonths(
                    request.paymentCycleMonths()
            );


            property.setMonthlyCostsText(
                    trimToNull(
                            request.monthlyCostsText()
                    )
            );


            /*
             * Nếu trước đó căn này là SALE,
             * sau đó Agent đổi thành RENT,
             * phải xóa dữ liệu riêng của SALE.
             */

            property.setSaleTransferType(
                    null
            );


            
            property.setTransferFeeDescription(
                    null
            );


            property.setTransferFeeBuyerText(
                    null
            );


            property.setTransferFeeSellerText(
                    null
            );



            property.setOccupancyStatus(
                    null
            );


            return;
        }


        // =================================================
        // SALE
        // =================================================

        if (
                request.transactionType()
                        == TransactionType.SALE
        ) {

            property.setSaleTransferType(
                    request.saleTransferType()
            );


            
            property.setTransferFeeDescription(
                    trimToNull(
                            request.transferFeeDescription()
                    )
            );


            // Phí sang nhượng - Bên mua
            property.setTransferFeeBuyerText(
                    trimToNull(
                            request.transferFeeBuyerText()
                    )
            );


            // Phí sang nhượng - Bên bán
            property.setTransferFeeSellerText(
                    trimToNull(
                            request.transferFeeSellerText()
                    )
            );



            property.setOccupancyStatus(
                    request.occupancyStatus()
            );


            /*
             * Nếu trước đó căn này là RENT,
             * sau đó Agent đổi thành SALE,
             * phải xóa dữ liệu riêng của RENT.
             */

            property.setDepositMonths(
                    null
            );


            property.setPaymentCycleMonths(
                    null
            );


            property.setMonthlyCostsText(
                    null
            );
        }
    }


    // =====================================================
    // HELPERS
    // =====================================================

    private String normalizeCode(
            String code
    ) {

        return code
                .trim()
                .toUpperCase();
    }


    private String normalizeSlug(
            String slug
    ) {

        return slug
                .trim()
                .toLowerCase();
    }


    private String normalizeCurrency(
            String currency
    ) {

        if (
                currency == null
                        ||
                currency.isBlank()
        ) {

            return "VND";
        }


        return currency
                .trim()
                .toUpperCase();
    }


    private String trimToNull(
            String value
    ) {

        if (
                value == null
        ) {

            return null;
        }


        String trimmed =
                value.trim();


        return trimmed.isEmpty()
                ? null
                : trimmed;
    }
}
