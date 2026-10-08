package com.gdbds.backend.service;

import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.ProjectRequest;
import com.gdbds.backend.dto.response.AmenityResponse;
import com.gdbds.backend.dto.response.ProjectResponse;
import com.gdbds.backend.entity.Amenity;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.enums.ProjectSaleStatus;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.AmenityRepository;
import com.gdbds.backend.repository.ProjectRepository;

@Service
public class ProjectService {

    // =====================================================
    // REPOSITORIES
    // =====================================================

    private final ProjectRepository
            projectRepository;

    private final AmenityRepository
            amenityRepository;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public ProjectService(

            ProjectRepository projectRepository,

            AmenityRepository amenityRepository

    ) {

        this.projectRepository =
                projectRepository;

        this.amenityRepository =
                amenityRepository;
    }


    // =====================================================
    // CREATE
    // =====================================================

    @Transactional
    public ProjectResponse create(
            ProjectRequest request
    ) {

        // =================================================
        // SLUG
        // =================================================

        String slug =
                normalizeSlug(
                        request.slug()
                );


        if (
                projectRepository
                        .existsBySlug(
                                slug
                        )
        ) {

            throw new DuplicateResourceException(
                    "Slug dự án đã tồn tại: "
                            + slug
            );
        }


        // =================================================
        // ENTITY
        // =================================================

        Project project =
                new Project();


        // =================================================
        // THÔNG TIN CƠ BẢN
        // =================================================

        project.setName(
                request
                        .name()
                        .trim()
        );


        project.setSlug(
                slug
        );


        project.setProjectCode(
                trimToNull(
                        request.projectCode()
                )
        );


        project.setAddress(
                trimToNull(
                        request.address()
                )
        );


        project.setDeveloper(
                trimToNull(
                        request.developer()
                )
        );


        // =================================================
        // VỊ TRÍ
        // =================================================

        project.setLatitude(
                request.latitude()
        );


        project.setLongitude(
                request.longitude()
        );


        // =================================================
        // TỔNG QUAN
        // =================================================

        project.setDescription(
                trimToNull(
                        request.description()
                )
        );


        // =================================================
        // MẶT BẰNG
        // =================================================

        project.setFloorPlanInfo(
                trimToNull(
                        request.floorPlanInfo()
                )
        );


        // =================================================
        // QUY MÔ
        // =================================================

        project.setScaleInfo(
                trimToNull(
                        request.scaleInfo()
                )
        );


        // =================================================
        // GIÁ
        // =================================================

        project.setPriceInfo(
                trimToNull(
                        request.priceInfo()
                )
        );


        // =================================================
        // PHÁP LÝ
        // =================================================

        project.setLegalInfo(
                trimToNull(
                        request.legalInfo()
                )
        );


        // =================================================
        // NĂM BÀN GIAO
        // =================================================

        project.setHandoverYear(
                request.handoverYear()
        );


        // =================================================
        // TÌNH TRẠNG MỞ BÁN
        //
        // Mặc định dự án mới là:
        // UPCOMING = Sắp mở bán
        // =================================================

        project.setSaleStatus(

                request.saleStatus()
                        != null

                        ? request.saleStatus()

                        : ProjectSaleStatus.UPCOMING
        );


        // =================================================
        // TRẠNG THÁI HIỂN THỊ
        //
        // Mặc định:
        // ACTIVE
        // =================================================

        project.setStatus(

                request.status()
                        != null

                        ? request.status()

                        : RecordStatus.ACTIVE
        );


        // =================================================
        // TIỆN ÍCH
        // =================================================

        project.setAmenities(
                resolveAmenities(
                        request.amenityIds()
                )
        );


        // =================================================
        // SAVE
        // =================================================

        Project saved =
                projectRepository
                        .save(
                                project
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // PUBLIC LIST
    //
    // User chỉ nhìn thấy Project ACTIVE.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ProjectResponse> getPublicList() {

        return projectRepository
                .findAllByStatusOrderByNameAsc(
                        RecordStatus.ACTIVE
                )
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // =====================================================
    // PUBLIC DETAIL BY SLUG
    //
    // User chỉ xem được Project ACTIVE.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public ProjectResponse getPublicBySlug(
            String slug
    ) {

        Project project =
                projectRepository
                        .findBySlugAndStatus(
                                normalizeSlug(
                                        slug
                                ),
                                RecordStatus.ACTIVE
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy dự án có slug = "
                                                        + slug
                                        )
                        );


        return toResponse(
                project
        );
    }


    // =====================================================
    // GET ALL
    //
    // Dùng cho khu vực quản trị.
    // Sau này AgentProjectsPage sẽ sử dụng.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ProjectResponse> getAll() {

        return projectRepository
                .findAll()
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // =====================================================
    // GET BY ID
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public ProjectResponse getById(
            Long id
    ) {

        return toResponse(
                findEntityById(
                        id
                )
        );
    }


    // =====================================================
    // UPDATE
    // =====================================================

    @Transactional
    public ProjectResponse update(

            Long id,

            ProjectRequest request

    ) {

        // =================================================
        // FIND
        // =================================================

        Project project =
                findEntityById(
                        id
                );


        // =================================================
        // SLUG
        // =================================================

        String slug =
                normalizeSlug(
                        request.slug()
                );


        if (
                projectRepository
                        .existsBySlugAndIdNot(
                                slug,
                                id
                        )
        ) {

            throw new DuplicateResourceException(
                    "Slug dự án đã tồn tại: "
                            + slug
            );
        }


        // =================================================
        // THÔNG TIN CƠ BẢN
        // =================================================

        project.setName(
                request
                        .name()
                        .trim()
        );


        project.setSlug(
                slug
        );


        project.setProjectCode(
                trimToNull(
                        request.projectCode()
                )
        );


        project.setAddress(
                trimToNull(
                        request.address()
                )
        );


        project.setDeveloper(
                trimToNull(
                        request.developer()
                )
        );


        // =================================================
        // VỊ TRÍ
        // =================================================

        project.setLatitude(
                request.latitude()
        );


        project.setLongitude(
                request.longitude()
        );


        // =================================================
        // TỔNG QUAN
        // =================================================

        project.setDescription(
                trimToNull(
                        request.description()
                )
        );


        // =================================================
        // MẶT BẰNG
        // =================================================

        project.setFloorPlanInfo(
                trimToNull(
                        request.floorPlanInfo()
                )
        );


        // =================================================
        // QUY MÔ
        // =================================================

        project.setScaleInfo(
                trimToNull(
                        request.scaleInfo()
                )
        );


        // =================================================
        // GIÁ
        // =================================================

        project.setPriceInfo(
                trimToNull(
                        request.priceInfo()
                )
        );


        // =================================================
        // PHÁP LÝ
        // =================================================

        project.setLegalInfo(
                trimToNull(
                        request.legalInfo()
                )
        );


        // =================================================
        // NĂM BÀN GIAO
        // =================================================

        project.setHandoverYear(
                request.handoverYear()
        );


        // =================================================
        // TÌNH TRẠNG MỞ BÁN
        //
        // Nếu Frontend không gửi saleStatus,
        // giữ nguyên trạng thái hiện tại.
        // =================================================

        if (
                request.saleStatus()
                        != null
        ) {

            project.setSaleStatus(
                    request.saleStatus()
            );
        }


        // =================================================
        // TRẠNG THÁI HIỂN THỊ
        //
        // Nếu Frontend không gửi status,
        // giữ nguyên ACTIVE / INACTIVE hiện tại.
        // =================================================

        if (
                request.status()
                        != null
        ) {

            project.setStatus(
                    request.status()
            );
        }


        // =================================================
        // TIỆN ÍCH
        // =================================================

        project.setAmenities(
                resolveAmenities(
                        request.amenityIds()
                )
        );


        // =================================================
        // SAVE
        // =================================================

        Project saved =
                projectRepository
                        .save(
                                project
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // DEACTIVATE / SOFT DELETE
    //
    // Không xóa record khỏi database.
    //
    // ACTIVE
    //      ↓
    // INACTIVE
    //
    // Các Property đang tham chiếu Project
    // sẽ không bị mất quan hệ.
    // =====================================================

    @Transactional
    public void deactivate(
            Long id
    ) {

        Project project =
                findEntityById(
                        id
                );


        project.setStatus(
                RecordStatus.INACTIVE
        );


        projectRepository
                .save(
                        project
                );
    }


    // =====================================================
    // FIND ENTITY
    // =====================================================

    private Project findEntityById(
            Long id
    ) {

        return projectRepository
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
    }


    // =====================================================
    // AMENITIES
    // =====================================================

    private Set<Amenity> resolveAmenities(
            Set<Long> amenityIds
    ) {

        // Không chọn tiện ích nào.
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


        // =================================================
        // KIỂM TRA ID KHÔNG TỒN TẠI
        // =================================================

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

    private ProjectResponse toResponse(
            Project project
    ) {

        // =================================================
        // AMENITIES
        // =================================================

        List<AmenityResponse> amenities =
                project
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
        //
        // Thứ tự phải khớp ProjectResponse.java
        // =================================================

        return new ProjectResponse(

                // ID
                project.getId(),


                // THÔNG TIN CƠ BẢN
                project.getName(),

                project.getSlug(),

                project.getProjectCode(),

                project.getAddress(),

                project.getDeveloper(),


                // LOCATION
                project.getLatitude(),

                project.getLongitude(),


                // TỔNG QUAN
                project.getDescription(),


                // MẶT BẰNG
                project.getFloorPlanInfo(),


                // QUY MÔ
                project.getScaleInfo(),


                // GIÁ
                project.getPriceInfo(),


                // PHÁP LÝ
                project.getLegalInfo(),


                // NĂM BÀN GIAO
                project.getHandoverYear(),


                // TRẠNG THÁI MỞ BÁN
                project.getSaleStatus(),


                // ACTIVE / INACTIVE
                project.getStatus(),


                // TIỆN ÍCH
                amenities,


                // CREATED / UPDATED
                project.getCreatedAt(),

                project.getUpdatedAt()
        );
    }


    // =====================================================
    // NORMALIZE SLUG
    // =====================================================

    private String normalizeSlug(
            String slug
    ) {

        return slug
                .trim()
                .toLowerCase();
    }


    // =====================================================
    // TRIM TO NULL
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