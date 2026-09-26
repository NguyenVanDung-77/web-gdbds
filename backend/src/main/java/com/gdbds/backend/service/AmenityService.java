package com.gdbds.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.AmenityRequest;
import com.gdbds.backend.dto.response.AmenityResponse;
import com.gdbds.backend.entity.Amenity;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.AmenityRepository;

@Service
public class AmenityService {

    private final AmenityRepository repository;

    public AmenityService(AmenityRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public AmenityResponse create(
            AmenityRequest request
    ) {

        String slug = request.slug()
                .trim()
                .toLowerCase();

        if (repository.existsBySlug(slug)) {

            throw new DuplicateResourceException(
                    "Slug tiện ích đã tồn tại: " + slug
            );
        }

        Amenity amenity = new Amenity();

        amenity.setName(request.name().trim());
        amenity.setSlug(slug);
        amenity.setIcon(request.icon());

        amenity.setStatus(
                request.status() != null
                        ? request.status()
                        : RecordStatus.ACTIVE
        );

        return toResponse(
                repository.save(amenity)
        );
    }

    @Transactional(readOnly = true)
    public List<AmenityResponse> getAll() {

        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AmenityResponse> getPublicList() {

        return repository
                .findAllByStatusOrderByNameAsc(
                        RecordStatus.ACTIVE
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AmenityResponse getById(Long id) {

        return toResponse(findById(id));
    }

    @Transactional
    public AmenityResponse update(
            Long id,
            AmenityRequest request
    ) {

        Amenity amenity = findById(id);

        String slug = request.slug()
                .trim()
                .toLowerCase();

        if (
                repository.existsBySlugAndIdNot(
                        slug,
                        id
                )
        ) {

            throw new DuplicateResourceException(
                    "Slug tiện ích đã tồn tại: " + slug
            );
        }

        amenity.setName(
                request.name().trim()
        );

        amenity.setSlug(slug);
        amenity.setIcon(request.icon());

        if (request.status() != null) {
            amenity.setStatus(
                    request.status()
            );
        }

        return toResponse(
                repository.save(amenity)
        );
    }

    @Transactional
    public void deactivate(Long id) {

        Amenity amenity =
                findById(id);

        amenity.setStatus(
                RecordStatus.INACTIVE
        );

        repository.save(amenity);
    }

    private Amenity findById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy tiện ích có id = " + id
                        )
                );
    }

    private AmenityResponse toResponse(
            Amenity amenity
    ) {

        return new AmenityResponse(
                amenity.getId(),
                amenity.getName(),
                amenity.getSlug(),
                amenity.getIcon(),
                amenity.getStatus()
        );
    }
}