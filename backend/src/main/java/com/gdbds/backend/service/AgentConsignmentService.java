package com.gdbds.backend.service;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.response.AgentConsignmentResponse;
import com.gdbds.backend.entity.Consignment;
import com.gdbds.backend.entity.ConsignmentImage;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.PropertyImage;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.ConsignmentImageRepository;
import com.gdbds.backend.repository.ConsignmentPublishPropertyImageRepository;
import com.gdbds.backend.repository.ConsignmentPublishPropertyRepository;
import com.gdbds.backend.repository.ConsignmentRepository;
import com.gdbds.backend.repository.UserRepository;

import jakarta.persistence.EntityManager;


@Service
public class AgentConsignmentService {

    private final ConsignmentRepository
            consignmentRepository;

    private final ConsignmentImageRepository
            consignmentImageRepository;

    private final UserRepository
            userRepository;

    private final ConsignmentPublishPropertyRepository
            propertyRepository;

    private final ConsignmentPublishPropertyImageRepository
            propertyImageRepository;

    private final EntityManager
            entityManager;


    public AgentConsignmentService(

            ConsignmentRepository consignmentRepository,

            ConsignmentImageRepository consignmentImageRepository,

            UserRepository userRepository,

            ConsignmentPublishPropertyRepository propertyRepository,

            ConsignmentPublishPropertyImageRepository propertyImageRepository,

            EntityManager entityManager

    ) {

        this.consignmentRepository =
                consignmentRepository;

        this.consignmentImageRepository =
                consignmentImageRepository;

        this.userRepository =
                userRepository;

        this.propertyRepository =
                propertyRepository;

        this.propertyImageRepository =
                propertyImageRepository;

        this.entityManager =
                entityManager;
    }


    // =====================================================
    // DANH SÁCH HỒ SƠ
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<AgentConsignmentResponse> getAll(
            ConsignmentStatus status
    ) {

        List<Consignment> consignments;


        if (
                status == null
        ) {

            consignments =
                    consignmentRepository
                            .findAllByOrderByCreatedAtDesc();

        } else {

            consignments =
                    consignmentRepository
                            .findAllByStatusOrderByCreatedAtDesc(
                                    status
                            );
        }


        return consignments
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // =====================================================
    // CHI TIẾT HỒ SƠ
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public AgentConsignmentResponse getById(
            Long id
    ) {

        Consignment consignment =
                consignmentRepository
                        .findById(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy hồ sơ ký gửi có id = "
                                                        + id
                                        )
                        );


        return toResponse(
                consignment
        );
    }


    // =====================================================
    // TIẾP NHẬN
    //
    // NEW -> CONTACTED
    // =====================================================

    @Transactional
    public AgentConsignmentResponse claim(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        Consignment consignment =
                consignmentRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy hồ sơ ký gửi có id = "
                                                        + id
                                        )
                        );


        if (
                consignment.getAssignedAgent()
                        != null

                        &&

                !consignment
                        .getAssignedAgent()
                        .getId()
                        .equals(
                                currentAgent.getId()
                        )
        ) {

            throw new BadRequestException(
                    "Hồ sơ này đã được Agent "
                            + consignment
                                    .getAssignedAgent()
                                    .getFullName()
                            + " tiếp nhận"
            );
        }


        if (
                consignment.getStatus()
                        != ConsignmentStatus.NEW
        ) {

            if (
                    consignment.getStatus()
                            == ConsignmentStatus.CONTACTED

                            &&

                    consignment.getAssignedAgent()
                            != null

                            &&

                    consignment
                            .getAssignedAgent()
                            .getId()
                            .equals(
                                    currentAgent.getId()
                            )
            ) {

                return toResponse(
                        consignment
                );
            }


            throw new BadRequestException(
                    "Hồ sơ không còn ở trạng thái chờ tiếp nhận"
            );
        }


        consignment.setAssignedAgent(
                currentAgent
        );


        consignment.setClaimedAt(
                LocalDateTime.now()
        );


        consignment.setCompletedAt(
                null
        );


        consignment.setStatus(
                ConsignmentStatus.CONTACTED
        );


        Consignment saved =
                consignmentRepository
                        .saveAndFlush(
                                consignment
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // XÁC MINH
    //
    // CONTACTED -> VERIFIED
    // =====================================================

    @Transactional
    public AgentConsignmentResponse verify(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        Consignment consignment =
                consignmentRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy hồ sơ ký gửi có id = "
                                                        + id
                                        )
                        );


        ensureOwner(
                consignment,
                currentAgent
        );


        if (
                consignment.getStatus()
                        != ConsignmentStatus.CONTACTED
        ) {

            if (
                    consignment.getStatus()
                            == ConsignmentStatus.VERIFIED
            ) {

                return toResponse(
                        consignment
                );
            }


            throw new BadRequestException(
                    "Chỉ hồ sơ đang tư vấn mới có thể xác minh"
            );
        }


        consignment.setStatus(
                ConsignmentStatus.VERIFIED
        );


        Consignment saved =
                consignmentRepository
                        .saveAndFlush(
                                consignment
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // ĐĂNG BẤT ĐỘNG SẢN
    //
    // VERIFIED -> CONVERTED
    // =====================================================

    @Transactional
    public AgentConsignmentResponse publish(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        // -------------------------------------------------
        // 1. KHÓA HỒ SƠ
        // -------------------------------------------------

        Consignment consignment =
                consignmentRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy hồ sơ ký gửi có id = "
                                                        + id
                                        )
                        );


        // -------------------------------------------------
        // 2. KIỂM TRA AGENT PHỤ TRÁCH
        // -------------------------------------------------

        ensureOwner(
                consignment,
                currentAgent
        );


        // -------------------------------------------------
        // 3. NẾU ĐÃ ĐĂNG
        // -------------------------------------------------

        if (
                consignment.getStatus()
                        == ConsignmentStatus.CONVERTED
        ) {

            return toResponse(
                    consignment
            );
        }


        // -------------------------------------------------
        // 4. CHỈ VERIFIED MỚI ĐƯỢC ĐĂNG
        // -------------------------------------------------

        if (
                consignment.getStatus()
                        != ConsignmentStatus.VERIFIED
        ) {

            throw new BadRequestException(
                    "Chỉ hồ sơ đã xác minh mới được đăng thành bất động sản"
            );
        }


        // -------------------------------------------------
        // 5. KIỂM TRA DỮ LIỆU
        // -------------------------------------------------

        validateForPublish(
                consignment
        );


        LocalDateTime now =
                LocalDateTime.now();


        long uniqueNumber =
                System.currentTimeMillis();


        // -------------------------------------------------
        // 6. TẠO PROPERTY
        // -------------------------------------------------

        Property property =
                new Property();


        // -------------------------------------------------
        // CODE
        // -------------------------------------------------

        property.setCode(
                buildPropertyCode(
                        consignment.getId(),
                        uniqueNumber
                )
        );


        // -------------------------------------------------
        // TITLE
        // -------------------------------------------------

        property.setTitle(
                consignment
                        .getTitle()
                        .trim()
        );


        // -------------------------------------------------
        // SLUG
        // -------------------------------------------------

        property.setSlug(
                buildPropertySlug(
                        consignment.getTitle(),
                        consignment.getId(),
                        uniqueNumber
                )
        );


        // -------------------------------------------------
        // PROJECT
        // -------------------------------------------------

        property.setProject(
                consignment.getProject()
        );


        // -------------------------------------------------
        // PROPERTY TYPE
        // -------------------------------------------------

        property.setPropertyType(
                consignment.getPropertyType()
        );


        // -------------------------------------------------
        // TRANSACTION TYPE
        // -------------------------------------------------

        property.setTransactionType(
                consignment.getTransactionType()
        );


        // -------------------------------------------------
        // ĐỊA CHỈ
        // -------------------------------------------------

        property.setAddress(
                consignment.getAddress()
        );


        // -------------------------------------------------
        // LATITUDE
        // -------------------------------------------------

        property.setLatitude(
                consignment.getLatitude()
        );


        // -------------------------------------------------
        // LONGITUDE
        // -------------------------------------------------

        property.setLongitude(
                consignment.getLongitude()
        );


        // -------------------------------------------------
        // GIÁ
        // -------------------------------------------------

        property.setPrice(
                consignment.getExpectedPrice()
        );


        property.setCurrency(
                "VND"
        );


        property.setPriceNegotiable(
                consignment.getPriceNegotiable()
        );


        // -------------------------------------------------
        // DIỆN TÍCH
        // -------------------------------------------------

        property.setArea(
                consignment.getArea()
        );


        // -------------------------------------------------
        // PHÒNG NGỦ
        // -------------------------------------------------

        property.setBedrooms(
                consignment.getBedrooms()
        );


        // -------------------------------------------------
        // PHÒNG TẮM
        // -------------------------------------------------

        property.setBathrooms(
                consignment.getBathrooms()
        );


        // -------------------------------------------------
        // TẦNG
        // -------------------------------------------------

        property.setFloor(
                consignment.getFloor()
        );


        // -------------------------------------------------
        // HƯỚNG
        // -------------------------------------------------

        property.setDirection(
                consignment.getDirection()
        );


        // -------------------------------------------------
        // HƯỚNG BAN CÔNG
        // -------------------------------------------------

        property.setBalconyDirection(
                consignment.getBalconyDirection()
        );


        // -------------------------------------------------
        // VIEW
        // -------------------------------------------------

        property.setPropertyView(
                consignment.getPropertyView()
        );


        // -------------------------------------------------
        // NỘI THẤT
        // -------------------------------------------------

        property.setFurnitureStatus(
                consignment.getFurnitureStatus()
        );


        // -------------------------------------------------
        // PHÁP LÝ
        // -------------------------------------------------

        property.setLegalStatus(
                consignment.getLegalStatus()
        );


        // -------------------------------------------------
        // MÔ TẢ
        // -------------------------------------------------

        property.setDescription(
                consignment.getDescription()
        );


        // -------------------------------------------------
        // TIỆN ÍCH
        // -------------------------------------------------

        property.setAmenities(
                new HashSet<>(
                        consignment.getAmenities()
                )
        );


        // -------------------------------------------------
        // TRẠNG THÁI BĐS
        // -------------------------------------------------

        property.setStatus(
                consignment.getPropertyStatus()
        );


        // -------------------------------------------------
        // FEATURED
        // -------------------------------------------------

        property.setFeatured(
                false
        );


        // -------------------------------------------------
        // VERIFIED
        // -------------------------------------------------

        property.setVerified(
                true
        );


        property.setVerifiedAt(
                now
        );


        property.setVerifiedBy(
                currentAgent
        );


        // -------------------------------------------------
        // AGENT PHỤ TRÁCH
        // -------------------------------------------------

        property.setAssignedAgent(
                currentAgent
        );


        // -------------------------------------------------
        // NGƯỜI TẠO
        // -------------------------------------------------

        property.setCreatedBy(
                currentAgent
        );


        // -------------------------------------------------
        // THỜI GIAN ĐĂNG
        // -------------------------------------------------

        property.setPublishedAt(
                now
        );


        // -------------------------------------------------
        // SAVE PROPERTY
        // -------------------------------------------------

        Property savedProperty =
                propertyRepository
                        .saveAndFlush(
                                property
                        );


        // -------------------------------------------------
        // 7. CHUYỂN ẢNH KÝ GỬI -> PROPERTY_IMAGES
        // -------------------------------------------------

        List<ConsignmentImage> consignmentImages =
                consignmentImageRepository
                        .findAllByConsignmentIdOrderBySortOrderAscIdAsc(
                                consignment.getId()
                        );


        if (
                !consignmentImages.isEmpty()
        ) {

            List<PropertyImage> propertyImages =
                    new ArrayList<>();


            for (
                    int index = 0;
                    index < consignmentImages.size();
                    index++
            ) {

                ConsignmentImage sourceImage =
                        consignmentImages.get(
                                index
                        );


                PropertyImage propertyImage =
                        new PropertyImage();


                propertyImage.setProperty(
                        savedProperty
                );


                propertyImage.setImageUrl(
                        sourceImage.getImageUrl()
                );


                propertyImage.setAltText(
                        savedProperty.getTitle()
                                + " - Ảnh "
                                + (index + 1)
                );


                propertyImage.setSortOrder(
                        index
                );


                propertyImage.setPrimary(
                        index == 0
                );


                propertyImages.add(
                        propertyImage
                );
            }


            propertyImageRepository
                    .saveAllAndFlush(
                            propertyImages
                    );
        }


        // -------------------------------------------------
        // 8. CONSIGNMENT -> CONVERTED
        // -------------------------------------------------

        entityManager
                .createNativeQuery(
                        """
                        UPDATE consignments
                        SET status = 'CONVERTED',
                            converted_property_id = :propertyId,
                            completed_at = :completedAt
                        WHERE id = :consignmentId
                        """
                )
                .setParameter(
                        "propertyId",
                        savedProperty.getId()
                )
                .setParameter(
                        "completedAt",
                        now
                )
                .setParameter(
                        "consignmentId",
                        consignment.getId()
                )
                .executeUpdate();


        entityManager.clear();


        Consignment updatedConsignment =
                consignmentRepository
                        .findById(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy hồ sơ sau khi đăng bất động sản"
                                        )
                        );


        return toResponse(
                updatedConsignment
        );
    }


    // =====================================================
    // KIỂM TRA DỮ LIỆU TRƯỚC KHI PUBLISH
    // =====================================================

    private void validateForPublish(
            Consignment consignment
    ) {

        if (
                consignment.getTitle()
                        == null
                        ||
                consignment.getTitle()
                        .isBlank()
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có tiêu đề bất động sản"
            );
        }


        if (
                consignment.getTransactionType()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có nhu cầu bán hoặc cho thuê"
            );
        }


        if (
                consignment.getPropertyType()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có loại bất động sản"
            );
        }


        if (
                consignment.getAddress()
                        == null
                        ||
                consignment.getAddress()
                        .isBlank()
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có địa chỉ bất động sản"
            );
        }


        if (
                consignment.getLatitude()
                        == null
                        ||
                consignment.getLongitude()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có tọa độ vị trí bất động sản"
            );
        }


        if (
                consignment.getExpectedPrice()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có giá bất động sản"
            );
        }


        if (
                consignment.getPriceNegotiable()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có thông tin thương lượng giá"
            );
        }


        if (
                consignment.getArea()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có diện tích"
            );
        }


        if (
                consignment.getBedrooms()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có số phòng ngủ"
            );
        }


        if (
                consignment.getBathrooms()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có số phòng tắm"
            );
        }


        if (
                consignment.getFloor()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có thông tin tầng"
            );
        }


        if (
                consignment.getDirection()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có hướng bất động sản"
            );
        }


        if (
                consignment.getBalconyDirection()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có hướng ban công"
            );
        }


        if (
                consignment.getFurnitureStatus()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có thông tin nội thất"
            );
        }


        if (
                consignment.getLegalStatus()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có thông tin pháp lý"
            );
        }


        if (
                consignment.getPropertyStatus()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có trạng thái bất động sản"
            );
        }


        if (
                consignment.getPropertyView()
                        == null
                        ||
                consignment.getPropertyView()
                        .isBlank()
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có thông tin view bất động sản"
            );
        }


        if (
                consignment.getDescription()
                        == null
                        ||
                consignment.getDescription()
                        .isBlank()
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có mô tả bất động sản"
            );
        }


        if (
                consignment.getAmenities()
                        == null
                        ||
                consignment.getAmenities()
                        .isEmpty()
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa có tiện ích bất động sản"
            );
        }
    }


    // =====================================================
    // KHÔNG PHÙ HỢP
    // =====================================================

    @Transactional
    public AgentConsignmentResponse reject(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        Consignment consignment =
                consignmentRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy hồ sơ ký gửi có id = "
                                                        + id
                                        )
                        );


        if (
                consignment.getStatus()
                        == ConsignmentStatus.CONVERTED
        ) {

            throw new BadRequestException(
                    "Hồ sơ đã được đăng thành bất động sản"
            );
        }


        if (
                consignment.getStatus()
                        == ConsignmentStatus.REJECTED
        ) {

            return toResponse(
                    consignment
            );
        }


        if (
                consignment.getAssignedAgent()
                        == null
        ) {

            consignment.setAssignedAgent(
                    currentAgent
            );


            consignment.setClaimedAt(
                    LocalDateTime.now()
            );

        } else {

            ensureOwner(
                    consignment,
                    currentAgent
            );
        }


        consignment.setStatus(
                ConsignmentStatus.REJECTED
        );


        consignment.setCompletedAt(
                LocalDateTime.now()
        );


        Consignment saved =
                consignmentRepository
                        .saveAndFlush(
                                consignment
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // TẠO PROPERTY CODE
    // =====================================================

    private String buildPropertyCode(

            Long consignmentId,

            long uniqueNumber

    ) {

        return "KG-"
                + consignmentId
                + "-"
                + uniqueNumber;
    }


    // =====================================================
    // TẠO SLUG PROPERTY
    // =====================================================

    private String buildPropertySlug(

            String title,

            Long consignmentId,

            long uniqueNumber

    ) {

        String normalized =
                Normalizer.normalize(
                        title,
                        Normalizer.Form.NFD
                );


        normalized =
                normalized
                        .replaceAll(
                                "\\p{M}",
                                ""
                        )
                        .replace(
                                'đ',
                                'd'
                        )
                        .replace(
                                'Đ',
                                'D'
                        )
                        .toLowerCase(
                                Locale.ROOT
                        )
                        .replaceAll(
                                "[^a-z0-9]+",
                                "-"
                        )
                        .replaceAll(
                                "^-+|-+$",
                                ""
                        );


        if (
                normalized.isBlank()
        ) {

            normalized =
                    "bat-dong-san";
        }


        String suffix =
                "-kg-"
                        + consignmentId
                        + "-"
                        + uniqueNumber;


        int maximumBaseLength =
                255
                        - suffix.length();


        if (
                normalized.length()
                        > maximumBaseLength
        ) {

            normalized =
                    normalized.substring(
                            0,
                            maximumBaseLength
                    );
        }


        return normalized
                + suffix;
    }


    // =====================================================
    // KIỂM TRA AGENT SỞ HỮU HỒ SƠ
    // =====================================================

    private void ensureOwner(

            Consignment consignment,

            User currentAgent

    ) {

        if (
                consignment.getAssignedAgent()
                        == null
        ) {

            throw new BadRequestException(
                    "Hồ sơ chưa được Agent tiếp nhận"
            );
        }


        if (
                !consignment
                        .getAssignedAgent()
                        .getId()
                        .equals(
                                currentAgent.getId()
                        )
        ) {

            throw new BadRequestException(
                    "Hồ sơ đang được Agent "
                            + consignment
                                    .getAssignedAgent()
                                    .getFullName()
                            + " phụ trách"
            );
        }
    }


    // =====================================================
    // LẤY AGENT ĐANG ĐĂNG NHẬP
    // =====================================================

    private User resolveCurrentAgent(
            Authentication authentication
    ) {

        if (
                authentication == null
                        ||
                !authentication.isAuthenticated()
        ) {

            throw new BadRequestException(
                    "Không xác định được tài khoản Agent đang đăng nhập"
            );
        }


        String username =
                authentication.getName();


        if (
                username == null
                        ||
                username.isBlank()
        ) {

            throw new BadRequestException(
                    "Không xác định được tài khoản Agent"
            );
        }


        User user =
                userRepository
                        .findByEmailIgnoreCase(
                                username.trim()
                        )
                        .orElseThrow(
                                () ->
                                        new BadRequestException(
                                                "Không tìm thấy Agent đang đăng nhập với email: "
                                                        + username
                                        )
                        );


        if (
                user.getRole()
                        != Role.AGENT
        ) {

            throw new BadRequestException(
                    "Tài khoản hiện tại không phải Agent"
            );
        }


        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new BadRequestException(
                    "Tài khoản Agent đang bị khóa"
            );
        }


        return user;
    }


    // =====================================================
    // ENTITY -> RESPONSE
    // =====================================================

    private AgentConsignmentResponse toResponse(
            Consignment consignment
    ) {

        Long propertyTypeId =
                null;

        String propertyTypeName =
                null;


        if (
                consignment.getPropertyType()
                        != null
        ) {

            propertyTypeId =
                    consignment
                            .getPropertyType()
                            .getId();


            propertyTypeName =
                    consignment
                            .getPropertyType()
                            .getName();
        }


        Long projectId =
                null;

        String projectName =
                null;


        if (
                consignment.getProject()
                        != null
        ) {

            projectId =
                    consignment
                            .getProject()
                            .getId();


            projectName =
                    consignment
                            .getProject()
                            .getName();
        }


        Long assignedAgentId =
                null;

        String assignedAgentName =
                null;


        if (
                consignment.getAssignedAgent()
                        != null
        ) {

            assignedAgentId =
                    consignment
                            .getAssignedAgent()
                            .getId();


            assignedAgentName =
                    consignment
                            .getAssignedAgent()
                            .getFullName();
        }


        // =================================================
        // TIỆN ÍCH
        // =================================================

        List<AgentConsignmentResponse.AmenityItem> amenities;


        if (
                consignment.getAmenities()
                        == null
        ) {

            amenities =
                    List.of();

        } else {

            amenities =
                    consignment
                            .getAmenities()
                            .stream()
                            .map(
                                    amenity ->
                                            new AgentConsignmentResponse.AmenityItem(

                                                    amenity.getId(),

                                                    amenity.getName()
                                            )
                            )
                            .toList();
        }


        // =================================================
        // HÌNH ẢNH
        // =================================================

        List<String> imageUrls =
                consignmentImageRepository
                        .findAllByConsignmentIdOrderBySortOrderAscIdAsc(
                                consignment.getId()
                        )
                        .stream()
                        .map(
                                ConsignmentImage::getImageUrl
                        )
                        .toList();


        // =================================================
        // RESPONSE
        // =================================================

        return new AgentConsignmentResponse(

                consignment.getId(),

                consignment.getTitle(),

                consignment.getFullName(),

                consignment.getPhone(),

                consignment.getEmail(),

                consignment.getTransactionType(),

                propertyTypeId,

                propertyTypeName,

                projectId,

                projectName,

                consignment.getAddress(),

                consignment.getLatitude(),

                consignment.getLongitude(),

                consignment.getExpectedPrice(),

                consignment.getPriceNegotiable(),

                consignment.getArea(),

                consignment.getBedrooms(),

                consignment.getBathrooms(),

                consignment.getFloor(),

                consignment.getDirection(),

                consignment.getBalconyDirection(),

                consignment.getFurnitureStatus(),

                consignment.getLegalStatus(),

                consignment.getPropertyStatus(),

                consignment.getPropertyView(),

                consignment.getDescription(),

                amenities,

                consignment.getStatus(),

                assignedAgentId,

                assignedAgentName,

                consignment.getClaimedAt(),

                consignment.getCompletedAt(),

                consignment.getCreatedAt(),

                consignment.getUpdatedAt(),

                imageUrls
        );
    }
}