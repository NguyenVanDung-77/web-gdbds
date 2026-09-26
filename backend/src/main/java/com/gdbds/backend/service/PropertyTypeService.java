package com.gdbds.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.PropertyTypeRequest;
import com.gdbds.backend.dto.response.PropertyTypeResponse;
import com.gdbds.backend.entity.PropertyType;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.PropertyTypeRepository;

@Service
public class PropertyTypeService {

    private final PropertyTypeRepository repository;

    public PropertyTypeService(PropertyTypeRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public PropertyTypeResponse create(PropertyTypeRequest request) {

        String slug = request.slug()
                .trim()
                .toLowerCase();

        if (repository.existsBySlug(slug)) {
            throw new DuplicateResourceException(
                    "Slug loại bất động sản đã tồn tại: " + slug
            );
        }

        PropertyType propertyType = new PropertyType();

        propertyType.setName(request.name().trim());
        propertyType.setSlug(slug);

        propertyType.setStatus(
                request.status() != null
                        ? request.status()
                        : RecordStatus.ACTIVE
        );

        PropertyType saved =
                repository.save(propertyType);

        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PropertyTypeResponse> getAll() {

        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PropertyTypeResponse> getPublicList() {

        return repository
                .findAllByStatusOrderByNameAsc(
                        RecordStatus.ACTIVE
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PropertyTypeResponse getById(Long id) {

        return toResponse(findById(id));
    }

    @Transactional
    public PropertyTypeResponse update(
            Long id,
            PropertyTypeRequest request
    ) {

        PropertyType propertyType =
                findById(id);

        String slug = request.slug()
                .trim()
                .toLowerCase();

        if (repository.existsBySlugAndIdNot(slug, id)) {
            throw new DuplicateResourceException(
                    "Slug loại bất động sản đã tồn tại: " + slug
            );
        }

        propertyType.setName(
                request.name().trim()
        );

        propertyType.setSlug(slug);

        if (request.status() != null) {
            propertyType.setStatus(
                    request.status()
            );
        }

        return toResponse(
                repository.save(propertyType)
        );
    }

    @Transactional
    public void deactivate(Long id) {

        PropertyType propertyType =
                findById(id);

        propertyType.setStatus(
                RecordStatus.INACTIVE
        );

        repository.save(propertyType);
    }

    private PropertyType findById(Long id) {

        return repository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy loại bất động sản có id = " + id
                        )
                );
    }

    private PropertyTypeResponse toResponse(
            PropertyType propertyType
    ) {

        return new PropertyTypeResponse(
                propertyType.getId(),
                propertyType.getName(),
                propertyType.getSlug(),
                propertyType.getStatus()
        );
    }
}