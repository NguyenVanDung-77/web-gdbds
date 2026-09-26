package com.gdbds.backend.service;

import com.gdbds.backend.dto.request.ProjectRequest;
import com.gdbds.backend.dto.response.AmenityResponse;
import com.gdbds.backend.dto.response.ProjectResponse;
import com.gdbds.backend.entity.Amenity;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.AmenityRepository;
import com.gdbds.backend.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final AmenityRepository amenityRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            AmenityRepository amenityRepository
    ) {
        this.projectRepository = projectRepository;
        this.amenityRepository = amenityRepository;
    }

    // =====================================================
    // CREATE
    // =====================================================

    @Transactional
    public ProjectResponse create(ProjectRequest request) {

        String slug = normalizeSlug(request.slug());

        if (projectRepository.existsBySlug(slug)) {

            throw new DuplicateResourceException(
                    "Slug dự án đã tồn tại: " + slug
            );
        }

        Project project = new Project();

        project.setName(request.name().trim());
        project.setSlug(slug);

        project.setProjectCode(
                trimToNull(request.projectCode())
        );

        project.setAddress(
                trimToNull(request.address())
        );

        project.setDeveloper(
                trimToNull(request.developer())
        );

        project.setLatitude(
                request.latitude()
        );

        project.setLongitude(
                request.longitude()
        );

        project.setDescription(
                trimToNull(request.description())
        );

        project.setLegalInfo(
                trimToNull(request.legalInfo())
        );

        project.setHandoverYear(
                request.handoverYear()
        );

        project.setStatus(
                request.status() != null
                        ? request.status()
                        : RecordStatus.ACTIVE
        );

        project.setAmenities(
                resolveAmenities(request.amenityIds())
        );

        Project saved =
                projectRepository.save(project);

        return toResponse(saved);
    }

    // =====================================================
    // PUBLIC LIST
    // =====================================================

    @Transactional(readOnly = true)
    public List<ProjectResponse> getPublicList() {

        return projectRepository
                .findAllByStatusOrderByNameAsc(
                        RecordStatus.ACTIVE
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // =====================================================
    // PUBLIC DETAIL BY SLUG
    // =====================================================

    @Transactional(readOnly = true)
    public ProjectResponse getPublicBySlug(
            String slug
    ) {

        Project project =
                projectRepository
                        .findBySlugAndStatus(
                                slug,
                                RecordStatus.ACTIVE
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy dự án có slug = "
                                                + slug
                                )
                        );

        return toResponse(project);
    }

    // =====================================================
    // ADMIN GET ALL
    // =====================================================

    @Transactional(readOnly = true)
    public List<ProjectResponse> getAll() {

        return projectRepository
                .findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // =====================================================
    // ADMIN GET BY ID
    // =====================================================

    @Transactional(readOnly = true)
    public ProjectResponse getById(Long id) {

        return toResponse(
                findEntityById(id)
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

        Project project =
                findEntityById(id);

        String slug =
                normalizeSlug(request.slug());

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

        project.setName(
                request.name().trim()
        );

        project.setSlug(slug);

        project.setProjectCode(
                trimToNull(request.projectCode())
        );

        project.setAddress(
                trimToNull(request.address())
        );

        project.setDeveloper(
                trimToNull(request.developer())
        );

        project.setLatitude(
                request.latitude()
        );

        project.setLongitude(
                request.longitude()
        );

        project.setDescription(
                trimToNull(request.description())
        );

        project.setLegalInfo(
                trimToNull(request.legalInfo())
        );

        project.setHandoverYear(
                request.handoverYear()
        );

        if (request.status() != null) {
            project.setStatus(
                    request.status()
            );
        }

        project.setAmenities(
                resolveAmenities(
                        request.amenityIds()
                )
        );

        return toResponse(
                projectRepository.save(project)
        );
    }

    // =====================================================
    // DEACTIVATE / SOFT DELETE
    // =====================================================

    @Transactional
    public void deactivate(Long id) {

        Project project =
                findEntityById(id);

        project.setStatus(
                RecordStatus.INACTIVE
        );

        projectRepository.save(project);
    }

    // =====================================================
    // FIND ENTITY
    // =====================================================

    private Project findEntityById(Long id) {

        return projectRepository
                .findById(id)
                .orElseThrow(() ->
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

        if (
                amenityIds == null
                        || amenityIds.isEmpty()
        ) {
            return new HashSet<>();
        }

        List<Amenity> amenities =
                amenityRepository
                        .findAllById(amenityIds);

        if (
                amenities.size()
                        != amenityIds.size()
        ) {

            Set<Long> foundIds =
                    amenities
                            .stream()
                            .map(Amenity::getId)
                            .collect(
                                    java.util.stream.Collectors.toSet()
                            );

            Set<Long> missingIds =
                    new HashSet<>(amenityIds);

            missingIds.removeAll(foundIds);

            throw new ResourceNotFoundException(
                    "Không tìm thấy tiện ích có id: "
                            + missingIds
            );
        }

        return new HashSet<>(amenities);
    }

    // =====================================================
    // ENTITY -> RESPONSE
    // =====================================================

    private ProjectResponse toResponse(
            Project project
    ) {

        List<AmenityResponse> amenities =
                project
                        .getAmenities()
                        .stream()
                        .sorted(
                                Comparator.comparing(
                                        Amenity::getName
                                )
                        )
                        .map(amenity ->
                                new AmenityResponse(
                                        amenity.getId(),
                                        amenity.getName(),
                                        amenity.getSlug(),
                                        amenity.getIcon(),
                                        amenity.getStatus()
                                )
                        )
                        .toList();

        return new ProjectResponse(
                project.getId(),
                project.getName(),
                project.getSlug(),
                project.getProjectCode(),
                project.getAddress(),
                project.getDeveloper(),
                project.getLatitude(),
                project.getLongitude(),
                project.getDescription(),
                project.getLegalInfo(),
                project.getHandoverYear(),
                project.getStatus(),
                amenities,
                project.getCreatedAt(),
                project.getUpdatedAt()
        );
    }

    // =====================================================
    // HELPERS
    // =====================================================

    private String normalizeSlug(
            String slug
    ) {

        return slug
                .trim()
                .toLowerCase();
    }

    private String trimToNull(
            String value
    ) {

        if (value == null) {
            return null;
        }

        String trimmed =
                value.trim();

        return trimmed.isEmpty()
                ? null
                : trimmed;
    }
}