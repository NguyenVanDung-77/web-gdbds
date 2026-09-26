package com.gdbds.backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import com.gdbds.backend.exception.BadRequestException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class ImageStorageService {

    private static final long MAX_FILE_SIZE =
            10L * 1024L * 1024L;

    private static final Set<String> ALLOWED_CONTENT_TYPES =
            Set.of(
                    "image/jpeg",
                    "image/png",
                    "image/webp"
            );

    private final Path uploadRoot;

    private final String storageProvider;

    private final Cloudinary cloudinary;


    public ImageStorageService(

            @Value("${app.upload.dir:uploads}")
            String uploadDir,

            @Value("${app.image-storage.provider:local}")
            String storageProvider,

            @Value("${cloudinary.cloud-name:}")
            String cloudName,

            @Value("${cloudinary.api-key:}")
            String apiKey,

            @Value("${cloudinary.api-secret:}")
            String apiSecret

    ) {

        this.uploadRoot =
                Paths.get(uploadDir)
                        .toAbsolutePath()
                        .normalize();

        this.storageProvider =
                storageProvider == null
                        ? "local"
                        : storageProvider
                                .trim()
                                .toLowerCase(
                                        Locale.ROOT
                                );


        /*
         * =========================================
         * LOCAL STORAGE
         * =========================================
         *
         * Localhost vẫn có thể lưu file vào:
         *
         * backend/uploads
         *
         * như project cũ.
         */
        if (
                !"cloudinary".equals(
                        this.storageProvider
                )
        ) {

            try {

                Files.createDirectories(
                        this.uploadRoot
                );

            } catch (IOException e) {

                throw new IllegalStateException(
                        "Không thể tạo thư mục upload",
                        e
                );
            }
        }


        /*
         * =========================================
         * CLOUDINARY
         * =========================================
         *
         * Khi deploy Render:
         *
         * app.image-storage.provider=cloudinary
         *
         * và cung cấp:
         *
         * cloudinary.cloud-name
         * cloudinary.api-key
         * cloudinary.api-secret
         */
        if (
                "cloudinary".equals(
                        this.storageProvider
                )
        ) {

            if (
                    isBlank(cloudName)
                            ||
                    isBlank(apiKey)
                            ||
                    isBlank(apiSecret)
            ) {

                throw new IllegalStateException(
                        "Thiếu cấu hình Cloudinary"
                );
            }

            this.cloudinary =
                    new Cloudinary(
                            ObjectUtils.asMap(
                                    "cloud_name",
                                    cloudName,
                                    "api_key",
                                    apiKey,
                                    "api_secret",
                                    apiSecret,
                                    "secure",
                                    true
                            )
                    );

        } else {

            this.cloudinary = null;
        }
    }


    public String store(
            MultipartFile file,
            String category,
            Long entityId
    ) {

        validate(file);

        String safeCategory =
                normalizeCategory(
                        category
                );

        if (
                entityId == null
                        ||
                entityId <= 0
        ) {

            throw new BadRequestException(
                    "ID đối tượng không hợp lệ"
            );
        }


        if (
                "cloudinary".equals(
                        storageProvider
                )
        ) {

            return storeCloudinary(
                    file,
                    safeCategory,
                    entityId
            );
        }


        return storeLocal(
                file,
                safeCategory,
                entityId
        );
    }


    /*
     * =============================================
     * CLOUDINARY STORE
     * =============================================
     */
    private String storeCloudinary(
            MultipartFile file,
            String category,
            Long entityId
    ) {

        try {

            String publicId =
                    UUID.randomUUID()
                            .toString();

            String folder =
                    "gdbds/"
                            + category
                            + "/"
                            + entityId;


            Map<?, ?> result =
                    cloudinary
                            .uploader()
                            .upload(
                                    file.getBytes(),

                                    ObjectUtils.asMap(
                                            "folder",
                                            folder,

                                            "public_id",
                                            publicId,

                                            "resource_type",
                                            "image",

                                            "overwrite",
                                            false,

                                            "unique_filename",
                                            false,

                                            "use_filename",
                                            false
                                    )
                            );


            Object secureUrl =
                    result.get(
                            "secure_url"
                    );


            if (
                    secureUrl == null
                            ||
                    secureUrl
                            .toString()
                            .isBlank()
            ) {

                throw new BadRequestException(
                        "Cloudinary không trả về URL ảnh"
                );
            }


            return secureUrl
                    .toString();


        } catch (BadRequestException e) {

            throw e;

        } catch (Exception e) {

            throw new BadRequestException(
                    "Không thể upload ảnh lên Cloudinary"
            );
        }
    }


    /*
     * =============================================
     * LOCAL STORE
     * =============================================
     */
    private String storeLocal(
            MultipartFile file,
            String category,
            Long entityId
    ) {

        String extension =
                resolveExtension(
                        file
                );


        String fileName =
                UUID.randomUUID()
                        + "."
                        + extension;


        Path directory =
                uploadRoot
                        .resolve(category)
                        .resolve(
                                String.valueOf(
                                        entityId
                                )
                        )
                        .normalize();


        /*
         * Chống path traversal.
         */
        if (
                !directory.startsWith(
                        uploadRoot
                )
        ) {

            throw new BadRequestException(
                    "Đường dẫn upload không hợp lệ"
            );
        }


        try {

            Files.createDirectories(
                    directory
            );


            Path target =
                    directory
                            .resolve(fileName)
                            .normalize();


            if (
                    !target.startsWith(
                            uploadRoot
                    )
            ) {

                throw new BadRequestException(
                        "Đường dẫn upload không hợp lệ"
                );
            }


            try (
                    InputStream inputStream =
                            file.getInputStream()
            ) {

                Files.copy(
                        inputStream,
                        target,
                        StandardCopyOption
                                .REPLACE_EXISTING
                );
            }


            return "/uploads/"
                    + category
                    + "/"
                    + entityId
                    + "/"
                    + fileName;


        } catch (IOException e) {

            throw new BadRequestException(
                    "Không thể lưu file "
                            + file.getOriginalFilename()
            );
        }
    }


    /*
     * =============================================
     * DELETE
     * =============================================
     */
    public void delete(
            String imageUrl
    ) {

        if (
                imageUrl == null
                        ||
                imageUrl.isBlank()
        ) {

            return;
        }


        /*
         * Ảnh Cloudinary.
         */
        if (
                isCloudinaryUrl(
                        imageUrl
                )
        ) {

            deleteCloudinary(
                    imageUrl
            );

            return;
        }


        /*
         * Ảnh local cũ.
         */
        deleteLocal(
                imageUrl
        );
    }


    private void deleteCloudinary(
            String imageUrl
    ) {

        if (
                cloudinary == null
        ) {

            return;
        }


        String publicId =
                extractCloudinaryPublicId(
                        imageUrl
                );


        if (
                publicId == null
                        ||
                publicId.isBlank()
        ) {

            return;
        }


        try {

            cloudinary
                    .uploader()
                    .destroy(
                            publicId,

                            ObjectUtils.asMap(
                                    "resource_type",
                                    "image",
                                    "invalidate",
                                    true
                            )
                    );

        } catch (Exception ignored) {

            /*
             * Không làm transaction nghiệp vụ
             * thất bại chỉ vì Cloudinary
             * không xóa được file cũ.
             */
        }
    }


    private void deleteLocal(
            String imageUrl
    ) {

        if (
                !imageUrl.startsWith(
                        "/uploads/"
                )
        ) {

            return;
        }


        String relative =
                imageUrl.substring(
                        "/uploads/".length()
                );


        Path target =
                uploadRoot
                        .resolve(relative)
                        .normalize();


        if (
                !target.startsWith(
                        uploadRoot
                )
        ) {

            return;
        }


        try {

            Files.deleteIfExists(
                    target
            );

        } catch (IOException ignored) {
        }
    }


    /*
     * =============================================
     * VALIDATION
     * =============================================
     */
    private void validate(
            MultipartFile file
    ) {

        if (
                file == null
                        ||
                file.isEmpty()
        ) {

            throw new BadRequestException(
                    "File ảnh không được rỗng"
            );
        }


        if (
                file.getSize()
                        > MAX_FILE_SIZE
        ) {

            throw new BadRequestException(
                    "Mỗi ảnh không được vượt quá 10MB"
            );
        }


        String contentType =
                file.getContentType();


        if (
                contentType == null
                        ||
                !ALLOWED_CONTENT_TYPES
                        .contains(
                                contentType
                                        .toLowerCase(
                                                Locale.ROOT
                                        )
                        )
        ) {

            throw new BadRequestException(
                    "Chỉ hỗ trợ JPG, PNG hoặc WEBP"
            );
        }
    }


    /*
     * =============================================
     * CATEGORY
     * =============================================
     */
    private String normalizeCategory(
            String category
    ) {

        if (
                category == null
                        ||
                category.isBlank()
        ) {

            throw new BadRequestException(
                    "Danh mục ảnh không hợp lệ"
            );
        }


        String normalized =
                category
                        .trim()
                        .toLowerCase(
                                Locale.ROOT
                        );


        /*
         * Chỉ cho:
         *
         * property-images
         * project-images
         * consignments
         * avatars
         *
         * hoặc các category tương tự
         * dùng chữ, số, dấu - và _.
         */
        if (
                !normalized.matches(
                        "[a-z0-9_-]+"
                )
        ) {

            throw new BadRequestException(
                    "Danh mục ảnh không hợp lệ"
            );
        }


        return normalized;
    }


    /*
     * =============================================
     * CLOUDINARY URL
     * =============================================
     */
    private boolean isCloudinaryUrl(
            String imageUrl
    ) {

        return imageUrl.startsWith(
                "https://res.cloudinary.com/"
        );
    }


    private String extractCloudinaryPublicId(
            String imageUrl
    ) {

        try {

            String marker =
                    "/upload/";

            int uploadIndex =
                    imageUrl.indexOf(
                            marker
                    );


            if (
                    uploadIndex < 0
            ) {

                return null;
            }


            String path =
                    imageUrl.substring(
                            uploadIndex
                                    + marker.length()
                    );


            /*
             * Cloudinary URL thường có dạng:
             *
             * /upload/v1234567890/gdbds/property/1/uuid.jpg
             *
             * Bỏ phần version v1234567890.
             */
            if (
                    path.matches(
                            "^v\\d+/.*"
                    )
            ) {

                int slashIndex =
                        path.indexOf(
                                '/'
                        );

                path =
                        path.substring(
                                slashIndex + 1
                        );
            }


            int extensionIndex =
                    path.lastIndexOf(
                            '.'
                    );


            if (
                    extensionIndex > 0
            ) {

                path =
                        path.substring(
                                0,
                                extensionIndex
                        );
            }


            return path;


        } catch (Exception e) {

            return null;
        }
    }


    /*
     * =============================================
     * EXTENSION
     * =============================================
     */
    private String resolveExtension(
            MultipartFile file
    ) {

        String contentType =
                file.getContentType();


        if (
                "image/png"
                        .equalsIgnoreCase(
                                contentType
                        )
        ) {

            return "png";
        }


        if (
                "image/webp"
                        .equalsIgnoreCase(
                                contentType
                        )
        ) {

            return "webp";
        }


        return "jpg";
    }


    private boolean isBlank(
            String value
    ) {

        return value == null
                ||
                value.isBlank();
    }
}