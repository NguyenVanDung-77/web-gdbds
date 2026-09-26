package com.gdbds.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.ImageRequest;
import com.gdbds.backend.dto.response.ImageResponse;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.ProjectImage;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.ProjectImageRepository;
import com.gdbds.backend.repository.ProjectRepository;

import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;

import com.gdbds.backend.exception.BadRequestException;

@Service
public class ProjectImageService {

    private final ProjectImageRepository imageRepository;
    private final ProjectRepository projectRepository;
    private final ImageStorageService storageService;

    public ProjectImageService(
            ProjectImageRepository imageRepository,
            ProjectRepository projectRepository,
            ImageStorageService storageService
    ) {
        this.imageRepository = imageRepository;
        this.projectRepository = projectRepository;
        this.storageService = storageService;
    }

    @Transactional(readOnly = true)
    public List<ImageResponse> getPublicImages(
            Long projectId
    ) {

        Project project =
                findProject(projectId);

        if (
                project.getStatus()
                        != RecordStatus.ACTIVE
        ) {

            throw new ResourceNotFoundException(
                    "Dự án hiện không khả dụng"
            );
        }

        return getResponses(projectId);
    }

    @Transactional(readOnly = true)
    public List<ImageResponse> getAdminImages(
            Long projectId
    ) {

        findProject(projectId);

        return getResponses(projectId);
    }

    @Transactional
    public ImageResponse add(
            Long projectId,
            ImageRequest request
    ) {

        Project project =
                findProject(projectId);

        long currentCount =
                imageRepository.countByProjectId(
                        projectId
                );

        boolean makePrimary =
                currentCount == 0
                        ||
                Boolean.TRUE.equals(
                        request.primary()
                );

        if (makePrimary) {
            clearPrimary(projectId);
        }

        ProjectImage image =
                new ProjectImage();

        image.setProject(project);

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

    @Transactional
    public ImageResponse update(
            Long projectId,
            Long imageId,
            ImageRequest request
    ) {

        findProject(projectId);

        ProjectImage image =
                findImage(
                        projectId,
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
            clearPrimary(projectId);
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

        ProjectImage saved =
                imageRepository.save(image);

        if (
                wasPrimary
                        &&
                Boolean.FALSE.equals(
                        request.primary()
                )
        ) {

            ensurePrimary(
                    projectId
            );
        }

        return toResponse(saved);
    }

   @Transactional
        public void delete(
                Long projectId,
                Long imageId
        ) {

        findProject(projectId);

        ProjectImage image =
                findImage(
                        projectId,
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
                        projectId
                );
        }
        }

    private Project findProject(
            Long projectId
    ) {

        return projectRepository
                .findById(projectId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy dự án có id = "
                                        + projectId
                        )
                );
    }

    private ProjectImage findImage(
            Long projectId,
            Long imageId
    ) {

        return imageRepository
                .findByIdAndProjectId(
                        imageId,
                        projectId
                )
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Không tìm thấy ảnh có id = "
                                        + imageId
                        )
                );
    }

    private List<ImageResponse> getResponses(
            Long projectId
    ) {

        return imageRepository
                .findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
                        projectId
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private void clearPrimary(
            Long projectId
    ) {

        List<ProjectImage> images =
                imageRepository
                        .findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
                                projectId
                        );

        images.forEach(
                image ->
                        image.setPrimary(false)
        );

        imageRepository.saveAll(images);
    }

    private void ensurePrimary(
            Long projectId
    ) {

        List<ProjectImage> images =
                imageRepository
                        .findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
                                projectId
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

            ProjectImage first =
                    images.get(0);

            first.setPrimary(true);

            imageRepository.save(first);
        }
    }

    private ImageResponse toResponse(
            ProjectImage image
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
                Long projectId,
                MultipartFile[] files
        ) {

        Project project =
                findProject(
                        projectId
                );

        validateFiles(files);

        long existingCount =
                imageRepository
                        .countByProjectId(
                                projectId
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
                                "projects",
                                projectId
                        );

                storedUrls.add(
                        imageUrl
                );

                ProjectImage image =
                        new ProjectImage();

                image.setProject(
                        project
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

                image.setPrimary(
                        existingCount == 0
                                &&
                        i == 0
                );

                ProjectImage saved =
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