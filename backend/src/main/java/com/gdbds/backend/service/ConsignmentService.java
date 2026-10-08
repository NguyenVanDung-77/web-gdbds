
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
import com.gdbds.backend.enums.TransactionType;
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

    private final ConsignmentRepository consignmentRepository;
    private final ConsignmentImageRepository consignmentImageRepository;
    private final PropertyTypeRepository propertyTypeRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;
    private final ImageStorageService imageStorageService;
    private final ConsignmentMailService consignmentMailService;
    private final CurrentUserService currentUserService;

    public ConsignmentService(
            ConsignmentRepository consignmentRepository,
            ConsignmentImageRepository consignmentImageRepository,
            PropertyTypeRepository propertyTypeRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            EntityManager entityManager,
            ImageStorageService imageStorageService,
            ConsignmentMailService consignmentMailService,
            CurrentUserService currentUserService
    ) {
        this.consignmentRepository = consignmentRepository;
        this.consignmentImageRepository = consignmentImageRepository;
        this.propertyTypeRepository = propertyTypeRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.entityManager = entityManager;
        this.imageStorageService = imageStorageService;
        this.consignmentMailService = consignmentMailService;
        this.currentUserService = currentUserService;
    }

    // Người dùng chỉ cần nhập họ tên, số điện thoại, loại BĐS,
    // giá mong muốn, địa chỉ và mô tả (nếu có).
    // Frontend sẽ gửi kèm transactionType SALE/RENT theo lựa chọn trên giao diện.
    @Transactional
    public ConsignmentResponse create(
            ConsignmentCreateRequest request,
            List<MultipartFile> images
    ) {
        List<MultipartFile> validImages = images == null
                ? List.of()
                : images.stream()
                        .filter(file -> file != null && !file.isEmpty())
                        .toList();

        if (validImages.size() > 20) {
            throw new BadRequestException("Mỗi hồ sơ chỉ được tải tối đa 20 ảnh");
        }
        if (request.transactionType() == null) {
            throw new BadRequestException("Vui lòng chọn nhu cầu bán hoặc cho thuê");
        }

        PropertyType propertyType = resolvePropertyType(request.propertyTypeId());
        Consignment consignment = new Consignment();

        // Thông tin khách hàng.
        consignment.setSubmittedBy(currentUserService.getCurrentUser());
        consignment.setFullName(request.fullName().trim());
        consignment.setPhone(request.phone().trim());
        consignment.setEmail(trimToNull(request.email()));

        // Các thông tin bắt buộc.
        consignment.setTransactionType(request.transactionType());
        consignment.setPropertyType(propertyType);
        consignment.setExpectedPrice(request.expectedPrice());
        consignment.setAddress(request.address().trim());
        consignment.setDescription(trimToNull(request.description()));

        // Tiêu đề không hiển thị trên biểu mẫu mới nhưng DB vẫn yêu cầu.
        String title = trimToNull(request.title());
        if (title == null) {
            String purpose = request.transactionType() == TransactionType.RENT
                    ? "Ký gửi cho thuê " : "Ký gửi bán ";
            title = purpose + propertyType.getName() + " - " + request.address().trim();
        }
        if (title.length() > 255) {
            title = title.substring(0, 255);
        }
        consignment.setTitle(title);

        // Tương thích các hồ sơ theo mẫu cũ; không bắt buộc nhập các trường này.
        if (request.projectId() != null) {
            consignment.setProject(resolveProject(request.projectId()));
        }
        consignment.setLatitude(request.latitude());
        consignment.setLongitude(request.longitude());
        consignment.setPriceNegotiable(request.priceNegotiable());
        consignment.setArea(request.area());
        consignment.setBedrooms(request.bedrooms());
        consignment.setBathrooms(request.bathrooms());
        consignment.setFloor(request.floor());
        consignment.setDirection(request.direction());
        consignment.setBalconyDirection(request.balconyDirection());
        consignment.setFurnitureStatus(request.furnitureStatus());
        consignment.setLegalStatus(request.legalStatus());
        consignment.setPropertyStatus(request.propertyStatus());
        consignment.setPropertyView(trimToNull(request.propertyView()));
        consignment.setAmenities(resolveAmenities(request.amenityIds()));
        consignment.setStatus(ConsignmentStatus.NEW);

        Consignment saved = consignmentRepository.saveAndFlush(consignment);

        // Mẫu ký gửi mới không yêu cầu ảnh. Vẫn tiếp nhận ảnh từ mẫu cũ nếu có.
        saveImagesIfAny(saved, validImages);

        // Giữ nguyên dịch vụ gửi thư đến TẤT CẢ Agent ACTIVE.
        // Lỗi gửi thư không được ngăn việc ghi nhận hồ sơ ký gửi.
        try {
            consignmentMailService.notifyAllAgents(saved);
        } catch (Exception exception) {
            System.err.println(
                    "[CONSIGNMENT MAIL ERROR] Consignment ID = "
                            + saved.getId() + ": " + exception.getMessage()
            );
        }

        return toResponse(saved);
    }

    private void saveImagesIfAny(Consignment consignment, List<MultipartFile> images) {
        if (images.isEmpty()) {
            return;
        }

        List<String> storedUrls = new ArrayList<>();
        List<ConsignmentImage> imageEntities = new ArrayList<>();
        try {
            for (int i = 0; i < images.size(); i++) {
                String url = imageStorageService.store(
                        images.get(i), "consignments", consignment.getId()
                );
                storedUrls.add(url);
                imageEntities.add(ConsignmentImage.builder()
                        .consignment(consignment)
                        .imageUrl(url)
                        .altText(consignment.getTitle())
                        .sortOrder(i)
                        .build());
            }
            consignmentImageRepository.saveAllAndFlush(imageEntities);
            consignment.getImages().addAll(imageEntities);
        } catch (RuntimeException exception) {
            for (String url : storedUrls) {
                try {
                    imageStorageService.delete(url);
                } catch (Exception cleanupException) {
                    System.err.println(
                            "[CONSIGNMENT IMAGE CLEANUP ERROR] " + cleanupException.getMessage()
                    );
                }
            }
            throw exception;
        }
    }

    // Danh sách chung, không giới hạn theo Agent nhận việc.
    @Transactional(readOnly = true)
    public List<ConsignmentResponse> getAll(ConsignmentStatus status) {
        List<Consignment> consignments = status == null
                ? consignmentRepository.findAllByOrderByCreatedAtDesc()
                : consignmentRepository.findAllByStatusOrderByCreatedAtDesc(status);
        return consignments.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public ConsignmentResponse getById(Long id) {
        return toResponse(findEntity(id));
    }

    @Transactional
    public ConsignmentResponse updateStatus(
            Long id, ConsignmentStatusUpdateRequest request
    ) {
        Consignment consignment = findEntity(id);
        consignment.setStatus(request.status());
        return toResponse(consignmentRepository.save(consignment));
    }

    @Transactional
    public ConsignmentResponse assignAgent(Long id, AssignAgentRequest request) {
        Consignment consignment = findEntity(id);
        consignment.setAssignedAgent(resolveAgent(request.agentId()));
        return toResponse(consignmentRepository.save(consignment));
    }

    private Consignment findEntity(Long id) {
        return consignmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy yêu cầu ký gửi có id = " + id
                ));
    }

    private PropertyType resolvePropertyType(Long id) {
        PropertyType type = propertyTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy loại BĐS có id = " + id
                ));
        if (type.getStatus() != RecordStatus.ACTIVE) {
            throw new BadRequestException("Loại bất động sản hiện không hoạt động");
        }
        return type;
    }

    private Project resolveProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy dự án có id = " + id
                ));
        if (project.getStatus() != RecordStatus.ACTIVE) {
            throw new BadRequestException("Dự án hiện không hoạt động");
        }
        return project;
    }

    private Set<Amenity> resolveAmenities(List<Long> amenityIds) {
        Set<Amenity> amenities = new HashSet<>();
        if (amenityIds == null || amenityIds.isEmpty()) {
            return amenities;
        }
        for (Long amenityId : new HashSet<>(amenityIds)) {
            if (amenityId == null || amenityId <= 0) {
                throw new BadRequestException("Tiện ích không hợp lệ");
            }
            Amenity amenity = entityManager.find(Amenity.class, amenityId);
            if (amenity == null) {
                throw new ResourceNotFoundException(
                        "Không tìm thấy tiện ích có id = " + amenityId
                );
            }
            amenities.add(amenity);
        }
        return amenities;
    }

    private User resolveAgent(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy nhân viên có id = " + id
                ));
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new BadRequestException("Tài khoản nhân viên đang bị khóa");
        }
        if (user.getRole() != Role.AGENT && user.getRole() != Role.ADMIN) {
            throw new BadRequestException("Tài khoản được chọn không phải AGENT hoặc ADMIN");
        }
        return user;
    }

    private ConsignmentResponse toResponse(Consignment consignment) {
        PropertyType propertyType = consignment.getPropertyType();
        Project project = consignment.getProject();
        User assignedAgent = consignment.getAssignedAgent();

        return new ConsignmentResponse(
                consignment.getId(),
                consignment.getFullName(),
                consignment.getPhone(),
                consignment.getEmail(),
                consignment.getTransactionType(),
                propertyType == null ? null : propertyType.getId(),
                propertyType == null ? null : propertyType.getName(),
                project == null ? null : project.getId(),
                project == null ? null : project.getName(),
                consignment.getAddress(),
                consignment.getExpectedPrice(),
                consignment.getArea(),
                consignment.getBedrooms(),
                consignment.getDescription(),
                consignment.getStatus(),
                assignedAgent == null ? null : assignedAgent.getId(),
                assignedAgent == null ? null : assignedAgent.getFullName(),
                consignment.getCreatedAt(),
                consignment.getUpdatedAt()
        );
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
