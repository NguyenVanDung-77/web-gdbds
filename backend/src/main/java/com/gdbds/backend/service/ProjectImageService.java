package com.gdbds.backend.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.gdbds.backend.dto.request.ImageRequest;
import com.gdbds.backend.dto.response.ImageResponse;
import com.gdbds.backend.dto.response.ProjectImageResponse;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.ProjectImage;
import com.gdbds.backend.enums.ProjectImageType;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.ProjectImageRepository;
import com.gdbds.backend.repository.ProjectRepository;

@Service
public class ProjectImageService {

    // =====================================================
    // CONSTANTS
    // =====================================================

    private static final int MAX_UPLOAD_FILES = 20;


    // =====================================================
    // REPOSITORIES / SERVICES
    // =====================================================

    private final ProjectImageRepository
            imageRepository;

    private final ProjectRepository
            projectRepository;

    private final ImageStorageService
            storageService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public ProjectImageService(

            ProjectImageRepository imageRepository,

            ProjectRepository projectRepository,

            ImageStorageService storageService

    ) {

        this.imageRepository =
                imageRepository;

        this.projectRepository =
                projectRepository;

        this.storageService =
                storageService;
    }


    // =====================================================
    // PUBLIC - DANH SÁCH ẢNH CŨ
    //
    // Giữ lại để ProjectImageController hiện tại
    // vẫn hoạt động.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ImageResponse> getPublicImages(
            Long projectId
    ) {

        Project project =
                findProject(
                        projectId
                );


        if (
                project.getStatus()
                        != RecordStatus.ACTIVE
        ) {

            throw new ResourceNotFoundException(
                    "Dự án hiện không khả dụng"
            );
        }


        return getLegacyResponses(
                projectId
        );
    }


    // =====================================================
    // ADMIN - DANH SÁCH ẢNH CŨ
    //
    // Giữ để controller Admin cũ vẫn compile.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ImageResponse> getAdminImages(
            Long projectId
    ) {

        findProject(
                projectId
        );


        return getLegacyResponses(
                projectId
        );
    }


    // =====================================================
    // AGENT / HỆ THỐNG MỚI
    //
    // Lấy toàn bộ ảnh dự án có đầy đủ imageType.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ProjectImageResponse> getProjectImages(
            Long projectId
    ) {

        findProject(
                projectId
        );


        return imageRepository
                .findAllByProjectIdOrderBySortOrderAscIdAsc(
                        projectId
                )
                .stream()
                .map(
                        this::toProjectImageResponse
                )
                .toList();
    }


    // =====================================================
    // PUBLIC - ẢNH MỚI
    //
    // User chỉ được xem ảnh của project ACTIVE.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ProjectImageResponse> getPublicProjectImages(
            Long projectId
    ) {

        Project project =
                findProject(
                        projectId
                );


        if (
                project.getStatus()
                        != RecordStatus.ACTIVE
        ) {

            throw new ResourceNotFoundException(
                    "Dự án hiện không khả dụng"
            );
        }


        return imageRepository
                .findAllByProjectIdOrderBySortOrderAscIdAsc(
                        projectId
                )
                .stream()
                .map(
                        this::toProjectImageResponse
                )
                .toList();
    }


    // =====================================================
    // LẤY ẢNH THEO LOẠI
    //
    // COVER
    // OVERVIEW
    // FLOOR_PLAN
    // GALLERY
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<ProjectImageResponse> getImagesByType(

            Long projectId,

            ProjectImageType imageType

    ) {

        findProject(
                projectId
        );


        ProjectImageType type =
                normalizeImageType(
                        imageType
                );


        return imageRepository
                .findAllByProjectIdAndImageTypeOrderBySortOrderAscIdAsc(
                        projectId,
                        type
                )
                .stream()
                .map(
                        this::toProjectImageResponse
                )
                .toList();
    }


    // =====================================================
    // LEGACY ADD URL
    //
    // Giữ lại chức năng cũ.
    //
    // Nếu primary = true:
    //     → coi ảnh là COVER.
    //
    // Nếu không:
    //     → GALLERY.
    // =====================================================

    @Transactional
    public ImageResponse add(

            Long projectId,

            ImageRequest request

    ) {

        Project project =
                findProject(
                        projectId
                );


        long currentCount =
                imageRepository
                        .countByProjectId(
                                projectId
                        );


        boolean makePrimary =
                currentCount == 0
                        ||
                Boolean.TRUE.equals(
                        request.primary()
                );


        if (makePrimary) {

            clearPrimary(
                    projectId
            );
        }


        ProjectImage image =
                new ProjectImage();


        image.setProject(
                project
        );


        image.setImageUrl(
                request
                        .imageUrl()
                        .trim()
        );


        image.setImageType(

                makePrimary

                        ? ProjectImageType.COVER

                        : ProjectImageType.GALLERY
        );


        image.setAltText(
                trimToNull(
                        request.altText()
                )
        );


        image.setSortOrder(

                request.sortOrder()
                        != null

                        ? request.sortOrder()

                        : (int) currentCount
        );


        image.setPrimary(
                makePrimary
        );


        ProjectImage saved =
                imageRepository
                        .save(
                                image
                        );


        return toLegacyResponse(
                saved
        );
    }


    // =====================================================
    // LEGACY UPDATE
    //
    // Giữ controller Admin cũ.
    // =====================================================

    @Transactional
    public ImageResponse update(

            Long projectId,

            Long imageId,

            ImageRequest request

    ) {

        findProject(
                projectId
        );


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

            clearPrimary(
                    projectId
            );


            image.setImageType(
                    ProjectImageType.COVER
            );
        }


        image.setImageUrl(
                request
                        .imageUrl()
                        .trim()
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
                imageRepository
                        .save(
                                image
                        );


        if (
                wasPrimary
                        &&
                Boolean.FALSE.equals(
                        request.primary()
                )
        ) {

            ensurePrimaryCover(
                    projectId
            );
        }


        return toLegacyResponse(
                saved
        );
    }


    // =====================================================
    // UPLOAD CŨ
    //
    // Giữ lại để AdminProjectImageController hiện tại
    // vẫn hoạt động.
    //
    // Nếu Project chưa có ảnh:
    //
    // ảnh đầu:
    //      COVER + primary
    //
    // ảnh còn lại:
    //      GALLERY
    // =====================================================

    @Transactional
    public List<ImageResponse> upload(

            Long projectId,

            MultipartFile[] files

    ) {

        Project project =
                findProject(
                        projectId
                );


        validateFiles(
                files
        );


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
                        storageService
                                .store(
                                        file,
                                        "projects",
                                        projectId
                                );


                storedUrls.add(
                        imageUrl
                );


                boolean firstProjectImage =
                        existingCount == 0
                                &&
                        i == 0;


                ProjectImage image =
                        new ProjectImage();


                image.setProject(
                        project
                );


                image.setImageUrl(
                        imageUrl
                );


                image.setImageType(

                        firstProjectImage

                                ? ProjectImageType.COVER

                                : ProjectImageType.GALLERY
                );


                image.setAltText(
                        trimToNull(
                                file.getOriginalFilename()
                        )
                );


                image.setSortOrder(
                        (int) existingCount
                                + i
                );


                image.setPrimary(
                        firstProjectImage
                );


                ProjectImage saved =
                        imageRepository
                                .save(
                                        image
                                );


                result.add(
                        toLegacyResponse(
                                saved
                        )
                );
            }


            return result;


        } catch (RuntimeException exception) {

            rollbackStoredFiles(
                    storedUrls
            );


            throw exception;
        }
    }


    // =====================================================
    // UPLOAD MỚI THEO LOẠI ẢNH
    //
    // Đây là method Agent sẽ sử dụng.
    // =====================================================

    @Transactional
    public List<ProjectImageResponse> uploadByType(

            Long projectId,

            ProjectImageType imageType,

            MultipartFile[] files

    ) {

        Project project =
                findProject(
                        projectId
                );


        ProjectImageType type =
                normalizeImageType(
                        imageType
                );


        validateFiles(
                files
        );


        // =================================================
        // COVER
        //
        // Chỉ upload 1 ảnh đại diện mỗi lần.
        // =================================================

        if (
                type == ProjectImageType.COVER
                        &&
                files.length != 1
        ) {

            throw new BadRequestException(
                    "Ảnh đại diện chỉ được tải lên 1 ảnh mỗi lần"
            );
        }


        long existingCount =
                imageRepository
                        .countByProjectId(
                                projectId
                        );


        long existingTypeCount =
                imageRepository
                        .countByProjectIdAndImageType(
                                projectId,
                                type
                        );


        List<ProjectImageResponse> result =
                new ArrayList<>();


        List<String> storedUrls =
                new ArrayList<>();


        try {

            // =================================================
            // Nếu upload COVER mới thì bỏ primary cũ.
            // =================================================

            if (
                    type == ProjectImageType.COVER
            ) {

                clearPrimary(
                        projectId
                );
            }


            for (
                    int i = 0;
                    i < files.length;
                    i++
            ) {

                MultipartFile file =
                        files[i];


                String imageUrl =
                        storageService
                                .store(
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


                image.setImageType(
                        type
                );


                image.setAltText(
                        trimToNull(
                                file.getOriginalFilename()
                        )
                );


                /*
                 * Thứ tự được tính theo toàn bộ Project
                 * để tránh trùng quá nhiều sortOrder.
                 */
                image.setSortOrder(
                        (int) existingCount
                                + i
                );


                image.setPrimary(
                        type == ProjectImageType.COVER
                                &&
                        i == 0
                );


                ProjectImage saved =
                        imageRepository
                                .save(
                                        image
                                );


                result.add(
                        toProjectImageResponse(
                                saved
                        )
                );
            }


            return result;


        } catch (RuntimeException exception) {

            rollbackStoredFiles(
                    storedUrls
            );


            throw exception;
        }
    }


    // =====================================================
    // CẬP NHẬT THÔNG TIN ẢNH
    //
    // Agent dùng để:
    //
    // - đổi loại ảnh
    // - đổi alt text
    // - đổi thứ tự
    // - đặt ảnh đại diện
    // =====================================================

    @Transactional
    public ProjectImageResponse updateMetadata(

            Long projectId,

            Long imageId,

            ProjectImageType imageType,

            String altText,

            Integer sortOrder,

            Boolean primary

    ) {

        findProject(
                projectId
        );


        ProjectImage image =
                findImage(
                        projectId,
                        imageId
                );


        ProjectImageType newType =
                imageType != null

                        ? imageType

                        : image.getImageType();


        // =================================================
        // PRIMARY chỉ hợp lệ cho COVER
        // =================================================

        boolean makePrimary =
                Boolean.TRUE.equals(
                        primary
                );


        if (makePrimary) {

            newType =
                    ProjectImageType.COVER;


            clearPrimary(
                    projectId
            );
        }


        image.setImageType(
                newType
        );


        if (
                altText != null
        ) {

            image.setAltText(
                    trimToNull(
                            altText
                    )
            );
        }


        if (
                sortOrder != null
        ) {

            if (
                    sortOrder < 0
            ) {

                throw new BadRequestException(
                        "Thứ tự ảnh không được âm"
                );
            }


            image.setSortOrder(
                    sortOrder
            );
        }


        if (
                primary != null
        ) {

            image.setPrimary(
                    primary
            );
        }


        /*
         * Một ảnh không phải COVER
         * thì không được giữ primary = true.
         */
        if (
                image.getImageType()
                        != ProjectImageType.COVER
        ) {

            image.setPrimary(
                    false
            );
        }


        ProjectImage saved =
                imageRepository
                        .save(
                                image
                        );


        ensurePrimaryCover(
                projectId
        );


        return toProjectImageResponse(
                saved
        );
    }


    // =====================================================
    // DELETE
    //
    // Xóa:
    // 1. record database
    // 2. file Cloudinary hoặc local
    // =====================================================

    @Transactional
    public void delete(

            Long projectId,

            Long imageId

    ) {

        findProject(
                projectId
        );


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


        imageRepository
                .delete(
                        image
                );


        imageRepository
                .flush();


        storageService
                .delete(
                        oldImageUrl
                );


        if (wasPrimary) {

            ensurePrimaryCover(
                    projectId
            );
        }
    }


    // =====================================================
    // FIND PROJECT
    // =====================================================

    private Project findProject(
            Long projectId
    ) {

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
    // FIND IMAGE
    // =====================================================

    private ProjectImage findImage(

            Long projectId,

            Long imageId

    ) {

        return imageRepository
                .findByIdAndProjectId(
                        imageId,
                        projectId
                )
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy ảnh có id = "
                                                + imageId
                                )
                );
    }


    // =====================================================
    // LEGACY RESPONSES
    // =====================================================

    private List<ImageResponse> getLegacyResponses(
            Long projectId
    ) {

        return imageRepository
                .findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
                        projectId
                )
                .stream()
                .map(
                        this::toLegacyResponse
                )
                .toList();
    }


    // =====================================================
    // CLEAR PRIMARY
    //
    // Toàn bộ Project chỉ có tối đa
    // một ảnh primary.
    // =====================================================

    private void clearPrimary(
            Long projectId
    ) {

        List<ProjectImage> images =
                imageRepository
                        .findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
                                projectId
                        );


        boolean changed =
                false;


        for (
                ProjectImage image
                : images
        ) {

            if (
                    Boolean.TRUE.equals(
                            image.getPrimary()
                    )
            ) {

                image.setPrimary(
                        false
                );


                changed =
                        true;
            }
        }


        if (changed) {

            imageRepository
                    .saveAll(
                            images
                    );
        }
    }


    // =====================================================
    // ĐẢM BẢO PROJECT CÓ ẢNH PRIMARY
    //
    // Ưu tiên:
    //
    // 1. COVER
    // 2. ảnh đầu tiên nếu project cũ chưa phân loại
    // =====================================================

    private void ensurePrimaryCover(
            Long projectId
    ) {

        List<ProjectImage> images =
                imageRepository
                        .findAllByProjectIdOrderByPrimaryDescSortOrderAscIdAsc(
                                projectId
                        );


        if (
                images.isEmpty()
        ) {

            return;
        }


        boolean hasPrimary =
                images
                        .stream()
                        .anyMatch(
                                image ->
                                        Boolean.TRUE.equals(
                                                image.getPrimary()
                                        )
                        );


        if (hasPrimary) {

            return;
        }


        ProjectImage candidate =
                images
                        .stream()
                        .filter(
                                image ->
                                        image.getImageType()
                                                == ProjectImageType.COVER
                        )
                        .findFirst()
                        .orElse(
                                images.get(0)
                        );


        candidate.setPrimary(
                true
        );


        /*
         * Nếu ảnh đầu tiên của dữ liệu cũ
         * chưa phải COVER thì chuyển nó thành COVER.
         */
        candidate.setImageType(
                ProjectImageType.COVER
        );


        imageRepository
                .save(
                        candidate
                );
    }


    // =====================================================
    // VALIDATE FILES
    //
    // Validation chi tiết định dạng và kích thước
    // đã được ImageStorageService xử lý.
    // =====================================================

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


        if (
                files.length
                        > MAX_UPLOAD_FILES
        ) {

            throw new BadRequestException(
                    "Chỉ được upload tối đa 20 ảnh mỗi lần"
            );
        }


        for (
                MultipartFile file
                : files
        ) {

            if (
                    file == null
                            ||
                    file.isEmpty()
            ) {

                throw new BadRequestException(
                        "Danh sách có file ảnh rỗng"
                );
            }
        }
    }


    // =====================================================
    // IMAGE TYPE
    // =====================================================

    private ProjectImageType normalizeImageType(
            ProjectImageType imageType
    ) {

        return imageType != null

                ? imageType

                : ProjectImageType.GALLERY;
    }


    // =====================================================
    // ROLLBACK FILE
    //
    // Nếu database lưu thất bại sau khi đã upload
    // một số ảnh lên Cloudinary/local.
    // =====================================================

    private void rollbackStoredFiles(
            List<String> storedUrls
    ) {

        for (
                String imageUrl
                : storedUrls
        ) {

            try {

                storageService
                        .delete(
                                imageUrl
                        );

            } catch (Exception ignored) {

                /*
                 * Không che mất exception chính.
                 */
            }
        }
    }


    // =====================================================
    // ENTITY -> IMAGE RESPONSE CŨ
    //
    // Giữ compatibility.
    // =====================================================

    private ImageResponse toLegacyResponse(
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


    // =====================================================
    // ENTITY -> PROJECT IMAGE RESPONSE MỚI
    // =====================================================

    private ProjectImageResponse toProjectImageResponse(
            ProjectImage image
    ) {

        return new ProjectImageResponse(

                image.getId(),

                image.getProject()
                        .getId(),

                image.getImageUrl(),

                image.getImageType(),

                image.getAltText(),

                image.getSortOrder(),

                image.getPrimary(),

                image.getCreatedAt()
        );
    }


    // =====================================================
    // STRING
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