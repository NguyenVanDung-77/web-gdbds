package com.gdbds.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.ImageRequest;
import com.gdbds.backend.dto.response.ImageResponse;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.PropertyImage;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.PropertyImageRepository;
import com.gdbds.backend.repository.PropertyRepository;

import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;

import com.gdbds.backend.exception.BadRequestException;

@Service
public class PropertyImageService {

    private final PropertyImageRepository imageRepository;
    private final PropertyRepository propertyRepository;
    private final ImageStorageService storageService;

    public PropertyImageService(
            PropertyImageRepository imageRepository,
            PropertyRepository propertyRepository,
            ImageStorageService storageService
    ) {
        this.imageRepository = imageRepository;
        this.propertyRepository = propertyRepository;
        this.storageService = storageService;
    }

    // =====================================================
    // PUBLIC
    // =====================================================

    @Transactional(readOnly = true)
    public List<ImageResponse> getPublicImages(
            Long propertyId
    ) {

        Property property =
                findProperty(propertyId);

        if (
                property.getDeletedAt() != null
                        ||
                (
                        property.getStatus() != PropertyStatus.AVAILABLE
                                &&
                        property.getStatus() != PropertyStatus.RESERVED
                )
        ) {

            throw new ResourceNotFoundException(
                    "Bất động sản không tồn tại hoặc không khả dụng"
            );
        }

        return getResponses(propertyId);
    }

    // =====================================================
    // ADMIN LIST
    // =====================================================

    @Transactional(readOnly = true)
    public List<ImageResponse> getAdminImages(
            Long propertyId
    ) {

        findAdminProperty(propertyId);

        return getResponses(propertyId);
    }

    // =====================================================
    // ADD
    // =====================================================

    @Transactional
    public ImageResponse add(
            Long propertyId,
            ImageRequest request
    ) {

        Property property =
                findAdminProperty(propertyId);

        long currentCount =
                imageRepository.countByPropertyId(
                        propertyId
                );

        boolean makePrimary =
                currentCount == 0
                        ||
                Boolean.TRUE.equals(
                        request.primary()
                );

        if (makePrimary) {
            clearPrimary(propertyId);
        }

        PropertyImage image =
                new PropertyImage();

        image.setProperty(property);

        image.setImageUrl(
                request.imageUrl().trim()
        );

        image.setAltText(
                trimToNull(
                        request.altText()
                )
        );

        image.setSortOrder(
                request.sortOrder() != null
                        ? request.sortOrder()
                        : (int) currentCount
        );

        image.setPrimary(
                makePrimary
        );

        return toResponse(
                imageRepository.save(image)
        );
    }

    // =====================================================
    // UPDATE
    // =====================================================

    @Transactional
    public ImageResponse update(
            Long propertyId,
            Long imageId,
            ImageRequest request
    ) {

        findAdminProperty(propertyId);

        PropertyImage image =
                findImage(
                        propertyId,
                        imageId
                );

        boolean wasPrimary =
                Boolean.TRUE.equals(
                        image.getPrimary()
                );

        if (
                Boolean.TRUE.equals(
                        request.primary()
                )
        ) {
            clearPrimary(propertyId);
        }

        image.setImageUrl(
                request.imageUrl().trim()
        );

        image.setAltText(
                trimToNull(
                        request.altText()
                )
        );

        if (
                request.sortOrder()
                        != null
        ) {
            image.setSortOrder(
                    request.sortOrder()
            );
        }

        if (
                request.primary()
                        != null
        ) {
            image.setPrimary(
                    request.primary()
            );
        }

        PropertyImage saved =
                imageRepository.save(image);

        /*
         * Nếu ảnh primary bị tắt,
         * đảm bảo vẫn còn một primary.
         */
        if (
                wasPrimary
                        &&
                Boolean.FALSE.equals(
                        request.primary()
                )
        ) {

            ensurePrimary(
                    propertyId
            );
        }

        return toResponse(saved);
    }

    // =====================================================
    // DELETE
    // =====================================================

    @Transactional
        public void delete(
                Long propertyId,
                Long imageId
        ) {

        findAdminProperty(propertyId);

        PropertyImage image =
                findImage(
                        propertyId,
                        imageId
                );

        boolean wasPrimary =
                Boolean.TRUE.equals(
                        image.getPrimary()
                );

        String oldImageUrl =
                image.getImageUrl();

        imageRepository.delete(
                image
        );

        imageRepository.flush();

        storageService.delete(
                oldImageUrl
        );

        if (wasPrimary) {

                ensurePrimary(
                        propertyId
                );
        }
        }

    // =====================================================
    // HELPERS
    // =====================================================

    private Property findProperty(
            Long propertyId
    ) {

        return propertyRepository
                .findById(propertyId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy BĐS có id = "
                                        + propertyId
                        )
                );
    }

    private Property findAdminProperty(
            Long propertyId
    ) {

        Property property =
                findProperty(propertyId);

        if (
                property.getDeletedAt()
                        != null
        ) {
            throw new ResourceNotFoundException(
                    "BĐS đã bị xóa"
            );
        }

        return property;
    }

    private PropertyImage findImage(
            Long propertyId,
            Long imageId
    ) {

        return imageRepository
                .findByIdAndPropertyId(
                        imageId,
                        propertyId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy ảnh có id = "
                                        + imageId
                        )
                );
    }

    private List<ImageResponse> getResponses(
            Long propertyId
    ) {

        return imageRepository
                .findAllByPropertyIdOrderByPrimaryDescSortOrderAscIdAsc(
                        propertyId
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private void clearPrimary(
            Long propertyId
    ) {

        List<PropertyImage> images =
                imageRepository
                        .findAllByPropertyIdOrderByPrimaryDescSortOrderAscIdAsc(
                                propertyId
                        );

        images.forEach(
                image ->
                        image.setPrimary(false)
        );

        imageRepository.saveAll(images);
    }

    private void ensurePrimary(
            Long propertyId
    ) {

        List<PropertyImage> images =
                imageRepository
                        .findAllByPropertyIdOrderByPrimaryDescSortOrderAscIdAsc(
                                propertyId
                        );

        if (images.isEmpty()) {
            return;
        }

        boolean hasPrimary =
                images.stream()
                        .anyMatch(image ->
                                Boolean.TRUE.equals(
                                        image.getPrimary()
                                )
                        );

        if (!hasPrimary) {

            PropertyImage first =
                    images.get(0);

            first.setPrimary(true);

            imageRepository.save(first);
        }
    }

    private ImageResponse toResponse(
            PropertyImage image
    ) {

        return new ImageResponse(
                image.getId(),
                image.getImageUrl(),
                image.getAltText(),
                image.getSortOrder(),
                image.getPrimary(),
                image.getCreatedAt()
        );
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


    @Transactional
        public List<ImageResponse> upload(
                Long propertyId,
                MultipartFile[] files
        ) {

        Property property =
                findAdminProperty(
                        propertyId
                );

        validateFiles(files);

        long existingCount =
                imageRepository
                        .countByPropertyId(
                                propertyId
                        );

        List<ImageResponse> result =
                new ArrayList<>();

        List<String> storedUrls =
                new ArrayList<>();

        try {

                for (
                        int i = 0;
                        i < files.length;
                        i++
                ) {

                MultipartFile file =
                        files[i];

                String imageUrl =
                        storageService.store(
                                file,
                                "properties",
                                propertyId
                        );

                storedUrls.add(
                        imageUrl
                );

                PropertyImage image =
                        new PropertyImage();

                image.setProperty(
                        property
                );

                image.setImageUrl(
                        imageUrl
                );

                image.setAltText(
                        file.getOriginalFilename()
                );

                image.setSortOrder(
                        (int)
                                existingCount
                                + i
                );

                /*
                * Nếu BĐS chưa có ảnh,
                * ảnh đầu tiên tự là primary.
                */
                image.setPrimary(
                        existingCount == 0
                                &&
                        i == 0
                );

                PropertyImage saved =
                        imageRepository.save(
                                image
                        );

                result.add(
                        toResponse(saved)
                );
                }

                return result;

        } catch (RuntimeException ex) {

                storedUrls.forEach(
                        storageService::delete
                );

                throw ex;
        }
        }

        private void validateFiles(
                MultipartFile[] files
        ) {

        if (
                files == null
                        ||
                files.length == 0
        ) {

                throw new BadRequestException(
                        "Hãy chọn ít nhất một ảnh"
                );
        }

        if (files.length > 20) {

                throw new BadRequestException(
                        "Chỉ được upload tối đa 20 ảnh mỗi lần"
                );
        }
        }
}