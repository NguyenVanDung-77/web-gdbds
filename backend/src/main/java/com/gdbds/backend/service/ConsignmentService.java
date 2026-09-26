package com.gdbds.backend.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.gdbds.backend.dto.request.AssignAgentRequest;
import com.gdbds.backend.dto.request.ConsignmentCreateRequest;
import com.gdbds.backend.dto.request.ConsignmentStatusUpdateRequest;
import com.gdbds.backend.dto.response.ConsignmentResponse;
import com.gdbds.backend.entity.Amenity;
import com.gdbds.backend.entity.Consignment;
import com.gdbds.backend.entity.ConsignmentImage;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.PropertyType;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.ConsignmentImageRepository;
import com.gdbds.backend.repository.ConsignmentRepository;
import com.gdbds.backend.repository.ProjectRepository;
import com.gdbds.backend.repository.PropertyTypeRepository;
import com.gdbds.backend.repository.UserRepository;

import jakarta.persistence.EntityManager;


@Service
public class ConsignmentService {

    // =====================================================
    // REPOSITORIES
    // =====================================================

    private final ConsignmentRepository
            consignmentRepository;

    private final ConsignmentImageRepository
            consignmentImageRepository;

    private final PropertyTypeRepository
            propertyTypeRepository;

    private final ProjectRepository
            projectRepository;

    private final UserRepository
            userRepository;


    // =====================================================
    // ENTITY MANAGER
    //
    // Dùng để lấy Amenity theo ID.
    // Chưa cần tạo AmenityRepository riêng.
    // =====================================================

    private final EntityManager
            entityManager;


    // =====================================================
    // SERVICES
    // =====================================================

    private final ImageStorageService
            imageStorageService;

    private final ConsignmentMailService
            consignmentMailService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public ConsignmentService(

            ConsignmentRepository consignmentRepository,

            ConsignmentImageRepository consignmentImageRepository,

            PropertyTypeRepository propertyTypeRepository,

            ProjectRepository projectRepository,

            UserRepository userRepository,

            EntityManager entityManager,

            ImageStorageService imageStorageService,

            ConsignmentMailService consignmentMailService

    ) {

        this.consignmentRepository =
                consignmentRepository;

        this.consignmentImageRepository =
                consignmentImageRepository;

        this.propertyTypeRepository =
                propertyTypeRepository;

        this.projectRepository =
                projectRepository;

        this.userRepository =
                userRepository;

        this.entityManager =
                entityManager;

        this.imageStorageService =
                imageStorageService;

        this.consignmentMailService =
                consignmentMailService;
    }


    // =====================================================
    // USER CREATE CONSIGNMENT
    // =====================================================

    @Transactional
    public ConsignmentResponse create(

            ConsignmentCreateRequest request,

            List<MultipartFile> images

    ) {

        // =================================================
        // 1. KIỂM TRA SỐ LƯỢNG ẢNH
        // =================================================

        if (
                images == null
                        ||
                images.isEmpty()
        ) {

            throw new BadRequestException(
                    "Vui lòng tải lên ít nhất 1 ảnh bất động sản"
            );
        }


        if (
                images.size() > 20
        ) {

            throw new BadRequestException(
                    "Mỗi hồ sơ chỉ được tải tối đa 20 ảnh"
            );
        }


        // =================================================
        // 2. TẠO HỒ SƠ
        // =================================================

        Consignment consignment =
                new Consignment();


        // =================================================
        // 3. THÔNG TIN NGƯỜI GỬI
        // =================================================

        consignment.setFullName(
                request
                        .fullName()
                        .trim()
        );


        consignment.setPhone(
                request
                        .phone()
                        .trim()
        );


        consignment.setEmail(
                trimToNull(
                        request.email()
                )
        );


        // =================================================
        // 4. TIÊU ĐỀ
        // =================================================

        consignment.setTitle(
                request
                        .title()
                        .trim()
        );


        // =================================================
        // 5. LOẠI GIAO DỊCH
        // =================================================

        consignment.setTransactionType(
                request.transactionType()
        );


        // =================================================
        // 6. LOẠI BẤT ĐỘNG SẢN
        //
        // Request đã bắt buộc propertyTypeId.
        // =================================================

        consignment.setPropertyType(
                resolvePropertyType(
                        request.propertyTypeId()
                )
        );


        // =================================================
        // 7. DỰ ÁN
        //
        // Không bắt buộc.
        // =================================================

        if (
                request.projectId()
                        != null
        ) {

            consignment.setProject(
                    resolveProject(
                            request.projectId()
                    )
            );
        }


        // =================================================
        // 8. ĐỊA CHỈ
        // =================================================

        consignment.setAddress(
                request
                        .address()
                        .trim()
        );


        // =================================================
        // 9. VỊ TRÍ
        // =================================================

        consignment.setLatitude(
                request.latitude()
        );


        consignment.setLongitude(
                request.longitude()
        );


        // =================================================
        // 10. GIÁ
        // =================================================

        consignment.setExpectedPrice(
                request.expectedPrice()
        );


        consignment.setPriceNegotiable(
                request.priceNegotiable()
        );


        // =================================================
        // 11. DIỆN TÍCH
        // =================================================

        consignment.setArea(
                request.area()
        );


        // =================================================
        // 12. PHÒNG NGỦ
        // =================================================

        consignment.setBedrooms(
                request.bedrooms()
        );


        // =================================================
        // 13. PHÒNG TẮM
        // =================================================

        consignment.setBathrooms(
                request.bathrooms()
        );


        // =================================================
        // 14. TẦNG
        // =================================================

        consignment.setFloor(
                request.floor()
        );


        // =================================================
        // 15. HƯỚNG
        // =================================================

        consignment.setDirection(
                request.direction()
        );


        // =================================================
        // 16. HƯỚNG BAN CÔNG
        // =================================================

        consignment.setBalconyDirection(
                request.balconyDirection()
        );


        // =================================================
        // 17. NỘI THẤT
        // =================================================

        consignment.setFurnitureStatus(
                request.furnitureStatus()
        );


        // =================================================
        // 18. PHÁP LÝ
        // =================================================

        consignment.setLegalStatus(
                request.legalStatus()
        );


        // =================================================
        // 19. TRẠNG THÁI CỦA BẤT ĐỘNG SẢN
        //
        // Không phải ConsignmentStatus.
        // =================================================

        consignment.setPropertyStatus(
                request.propertyStatus()
        );


        // =================================================
        // 20. VIEW
        // =================================================

        consignment.setPropertyView(
                request
                        .propertyView()
                        .trim()
        );


        // =================================================
        // 21. MÔ TẢ
        // =================================================

        consignment.setDescription(
                request
                        .description()
                        .trim()
        );


        // =================================================
        // 22. TIỆN ÍCH
        // =================================================

        Set<Amenity> amenities =
                resolveAmenities(
                        request.amenityIds()
                );


        consignment.setAmenities(
                amenities
        );


        // =================================================
        // 23. TRẠNG THÁI XỬ LÝ HỒ SƠ
        //
        // Hồ sơ mới luôn bắt đầu từ NEW.
        // =================================================

        consignment.setStatus(
                ConsignmentStatus.NEW
        );


        // =================================================
        // 24. SAVE CONSIGNMENT
        //
        // Save trước để sinh ID.
        //
        // Khi save, Hibernate cũng lưu:
        //
        // consignment_amenities
        //
        // vì amenities đã được gắn vào entity.
        // =================================================

        Consignment savedConsignment =
                consignmentRepository
                        .saveAndFlush(
                                consignment
                        );


        // =================================================
        // 25. LƯU HÌNH ẢNH
        // =================================================

        List<String> storedImageUrls =
                new ArrayList<>();


        List<ConsignmentImage> imageEntities =
                new ArrayList<>();


        try {

            for (
                    int index = 0;
                    index < images.size();
                    index++
            ) {

                MultipartFile file =
                        images.get(
                                index
                        );


                // =========================================
                // LƯU FILE VẬT LÝ
                // =========================================

                String imageUrl =
                        imageStorageService
                                .store(
                                        file,
                                        "consignments",
                                        savedConsignment
                                                .getId()
                                );


                storedImageUrls.add(
                        imageUrl
                );


                // =========================================
                // TẠO CONSIGNMENT IMAGE
                // =========================================

                ConsignmentImage image =
                        ConsignmentImage
                                .builder()

                                .consignment(
                                        savedConsignment
                                )

                                .imageUrl(
                                        imageUrl
                                )

                                .altText(
                                        savedConsignment
                                                .getTitle()
                                )

                                .sortOrder(
                                        index
                                )

                                .build();


                imageEntities.add(
                        image
                );
            }


            // =============================================
            // LƯU DANH SÁCH ẢNH
            // =============================================

            consignmentImageRepository
                    .saveAllAndFlush(
                            imageEntities
                    );


            // =============================================
            // ĐỒNG BỘ LIST TRONG ENTITY
            // =============================================

            savedConsignment
                    .getImages()
                    .addAll(
                            imageEntities
                    );


        } catch (RuntimeException exception) {

            // =============================================
            // NẾU LƯU ẢNH LỖI
            //
            // Xóa các file vật lý đã tạo.
            // Database sẽ rollback nhờ @Transactional.
            // =============================================

            for (
                    String imageUrl
                    : storedImageUrls
            ) {

                try {

                    imageStorageService
                            .delete(
                                    imageUrl
                            );

                } catch (Exception deleteException) {

                    System.err.println(
                            "[CONSIGNMENT IMAGE CLEANUP ERROR] "
                                    + imageUrl
                                    + " | "
                                    + deleteException.getMessage()
                    );
                }
            }


            throw exception;
        }


        // =================================================
        // 26. GỬI GMAIL CHO AGENT
        //
        // Không đưa latitude / longitude / map vào email.
        // =================================================

        try {

            consignmentMailService
                    .notifyAllAgents(
                            savedConsignment
                    );

        } catch (Exception exception) {

            // Không để lỗi Gmail làm mất hồ sơ.

            System.err.println(
                    "[CONSIGNMENT MAIL ERROR] "
                            + "Không gửi được thông báo cho Agent. "
                            + "Consignment ID = "
                            + savedConsignment.getId()
                            + ". Error = "
                            + exception.getMessage()
            );
        }


        // =================================================
        // 27. RESPONSE
        // =================================================

        return toResponse(
                savedConsignment
        );
    }


    // =====================================================
    // GET ALL
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ConsignmentResponse> getAll(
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
    // DETAIL
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public ConsignmentResponse getById(
            Long id
    ) {

        return toResponse(
                findEntity(
                        id
                )
        );
    }


    // =====================================================
    // UPDATE STATUS
    // =====================================================

    @Transactional
    public ConsignmentResponse updateStatus(

            Long id,

            ConsignmentStatusUpdateRequest request

    ) {

        Consignment consignment =
                findEntity(
                        id
                );


        consignment.setStatus(
                request.status()
        );


        return toResponse(
                consignmentRepository
                        .save(
                                consignment
                        )
        );
    }


    // =====================================================
    // ASSIGN AGENT
    // =====================================================

    @Transactional
    public ConsignmentResponse assignAgent(

            Long id,

            AssignAgentRequest request

    ) {

        Consignment consignment =
                findEntity(
                        id
                );


        User agent =
                resolveAgent(
                        request.agentId()
                );


        consignment.setAssignedAgent(
                agent
        );


        return toResponse(
                consignmentRepository
                        .save(
                                consignment
                        )
        );
    }


    // =====================================================
    // FIND CONSIGNMENT
    // =====================================================

    private Consignment findEntity(
            Long id
    ) {

        return consignmentRepository
                .findById(
                        id
                )
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy yêu cầu ký gửi có id = "
                                                + id
                                )
                );
    }


    // =====================================================
    // PROPERTY TYPE
    // =====================================================

    private PropertyType resolvePropertyType(
            Long id
    ) {

        PropertyType type =
                propertyTypeRepository
                        .findById(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy loại BĐS có id = "
                                                        + id
                                        )
                        );


        if (
                type.getStatus()
                        != RecordStatus.ACTIVE
        ) {

            throw new BadRequestException(
                    "Loại bất động sản hiện không hoạt động"
            );
        }


        return type;
    }


    // =====================================================
    // PROJECT
    // =====================================================

    private Project resolveProject(
            Long id
    ) {

        Project project =
                projectRepository
                        .findById(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy dự án có id = "
                                                        + id
                                        )
                        );


        if (
                project.getStatus()
                        != RecordStatus.ACTIVE
        ) {

            throw new BadRequestException(
                    "Dự án hiện không hoạt động"
            );
        }


        return project;
    }


    // =====================================================
    // AMENITIES
    //
    // Nhận danh sách ID từ USER.
    //
    // Ví dụ:
    //
    // amenityIds = [1, 2, 5]
    //
    // rồi chuyển thành:
    //
    // Set<Amenity>
    //
    // để Hibernate lưu vào consignment_amenities.
    // =====================================================

    private Set<Amenity> resolveAmenities(
            List<Long> amenityIds
    ) {

        if (
                amenityIds == null
                        ||
                amenityIds.isEmpty()
        ) {

            throw new BadRequestException(
                    "Vui lòng chọn ít nhất 1 tiện ích"
            );
        }


        Set<Long> uniqueIds =
                new HashSet<>(
                        amenityIds
                );


        Set<Amenity> amenities =
                new HashSet<>();


        for (
                Long amenityId
                : uniqueIds
        ) {

            if (
                    amenityId == null
                            ||
                    amenityId <= 0
            ) {

                throw new BadRequestException(
                        "Tiện ích không hợp lệ"
                );
            }


            Amenity amenity =
                    entityManager.find(
                            Amenity.class,
                            amenityId
                    );


            if (
                    amenity == null
            ) {

                throw new ResourceNotFoundException(
                        "Không tìm thấy tiện ích có id = "
                                + amenityId
                );
            }


            amenities.add(
                    amenity
            );
        }


        return amenities;
    }


    // =====================================================
    // AGENT
    // =====================================================

    private User resolveAgent(
            Long id
    ) {

        User user =
                userRepository
                        .findById(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy nhân viên có id = "
                                                        + id
                                        )
                        );


        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new BadRequestException(
                    "Tài khoản nhân viên đang bị khóa"
            );
        }


        if (
                user.getRole()
                        != Role.AGENT

                        &&

                user.getRole()
                        != Role.ADMIN
        ) {

            throw new BadRequestException(
                    "Tài khoản được chọn không phải AGENT hoặc ADMIN"
            );
        }


        return user;
    }


    // =====================================================
    // ENTITY -> RESPONSE
    //
    // Tạm thời giữ đúng cấu trúc ConsignmentResponse
    // hiện tại.
    //
    // Ở bước sau ta sẽ mở rộng DTO response để Agent
    // và USER xem được toàn bộ trường mới.
    // =====================================================

    private ConsignmentResponse toResponse(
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


        Long agentId =
                null;

        String agentName =
                null;


        if (
                consignment.getAssignedAgent()
                        != null
        ) {

            agentId =
                    consignment
                            .getAssignedAgent()
                            .getId();


            agentName =
                    consignment
                            .getAssignedAgent()
                            .getFullName();
        }


        return new ConsignmentResponse(

                consignment.getId(),

                consignment.getFullName(),

                consignment.getPhone(),

                consignment.getEmail(),

                consignment.getTransactionType(),

                propertyTypeId,

                propertyTypeName,

                projectId,

                projectName,

                consignment.getAddress(),

                consignment.getExpectedPrice(),

                consignment.getArea(),

                consignment.getBedrooms(),

                consignment.getDescription(),

                consignment.getStatus(),

                agentId,

                agentName,

                consignment.getCreatedAt(),

                consignment.getUpdatedAt()
        );
    }


    // =====================================================
    // STRING HELPER
    // =====================================================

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