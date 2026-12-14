
package com.gdbds.backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;

import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.security.ImageUploadGuard;
import com.gdbds.backend.security.ImageUploadGuard.SafeImage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.LinkOption;

import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class ImageStorageService {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    ImageStorageService.class
            );

    private static final Set<String> ALLOWED_CATEGORIES =
            Set.of(

                    "properties",

                    "projects",

                    "consignments",

                    "property-images",

                    "project-images",

                    "avatars"
            );

    private static final String UUID_PATTERN =

            "[0-9a-fA-F]{8}-"
            + "[0-9a-fA-F]{4}-"
            + "[0-9a-fA-F]{4}-"
            + "[0-9a-fA-F]{4}-"
            + "[0-9a-fA-F]{12}";

    private final Path uploadRoot;

    private final String storageProvider;

    private final Cloudinary cloudinary;

    private final String cloudName;

    // =====================================================
    // CONSTRUCTOR
    // =====================================================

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

        this.storageProvider =

                storageProvider == null

                        ? "local"

                        : storageProvider.trim()
                                .toLowerCase(Locale.ROOT);

        this.cloudName =

                cloudName == null

                        ? ""

                        : cloudName.trim();

        if (
                !"local".equals(this.storageProvider)

                && !"cloudinary".equals(
                        this.storageProvider
                )
        ) {

            throw new IllegalStateException(
                    "Image storage provider không hợp lệ"
            );
        }

        Path configuredRoot =
                Paths.get(uploadDir)
                        .toAbsolutePath()
                        .normalize();

        // LOCAL STORAGE

        if ("local".equals(this.storageProvider)) {

            try {

                Files.createDirectories(configuredRoot);

                this.uploadRoot =
                        configuredRoot.toRealPath();

            } catch (IOException exception) {

                throw new IllegalStateException(
                        "Không thể tạo thư mục upload",
                        exception
                );
            }

        } else {

            this.uploadRoot = configuredRoot;
        }

        // CLOUDINARY STORAGE

        if (
                "cloudinary".equals(
                        this.storageProvider
                )
        ) {

            if (
                    isBlank(this.cloudName)

                    || isBlank(apiKey)

                    || isBlank(apiSecret)
            ) {

                throw new IllegalStateException(
                        "Thiếu cấu hình Cloudinary"
                );
            }

            this.cloudinary =

                    new Cloudinary(

                            ObjectUtils.asMap(

                                    "cloud_name",
                                    this.cloudName,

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

    // =====================================================
    // STORE IMAGE
    // =====================================================

    public String store(

            MultipartFile file,

            String category,

            Long entityId

    ) {

        String safeCategory =
                normalizeCategory(category);

        if (
                entityId == null
                || entityId <= 0
        ) {

            throw new BadRequestException(
                    "ID đối tượng không hợp lệ"
            );
        }

        // Chỉ lưu dữ liệu ảnh đã được xử lý an toàn.

        SafeImage safeImage =
                ImageUploadGuard.sanitize(file);

        if (
                "cloudinary".equals(
                        storageProvider
                )
        ) {

            return storeCloudinary(

                    safeImage,

                    safeCategory,

                    entityId
            );
        }

        return storeLocal(

                safeImage,

                safeCategory,

                entityId
        );
    }

    // =====================================================
    // CLOUDINARY STORE
    // =====================================================

    private String storeCloudinary(

            SafeImage image,

            String category,

            Long entityId

    ) {

        try {

            String publicId =
                    UUID.randomUUID().toString();

            String folder =
                    "gdbds/"
                    + category
                    + "/"
                    + entityId;

            Map<?, ?> result =

                    cloudinary.uploader().upload(

                            image.bytes(),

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
                    result.get("secure_url");

            if (
                    secureUrl == null

                    || secureUrl.toString().isBlank()

                    || !secureUrl.toString()
                            .startsWith(
                                    cloudinaryUrlPrefix()
                            )
            ) {

                throw new BadRequestException(
                        "Cloudinary không trả về URL ảnh hợp lệ"
                );
            }

            return secureUrl.toString();

        } catch (BadRequestException exception) {

            throw exception;

        } catch (Exception exception) {

            logger.warn(
                    "Cloudinary image upload failed"
            );

            throw new BadRequestException(
                    "Không thể upload ảnh lên Cloudinary"
            );
        }
    }

    // =====================================================
    // LOCAL STORE
    // =====================================================

    private String storeLocal(

            SafeImage image,

            String category,

            Long entityId

    ) {

        String fileName =

                UUID.randomUUID()
                + "."
                + image.extension();

        Path temporaryFile = null;

        try {

            Path categoryDirectory =
                    uploadRoot.resolve(category);

            ensureSafeDirectory(
                    categoryDirectory
            );

            Path directory =
                    categoryDirectory.resolve(
                            String.valueOf(entityId)
                    );

            ensureSafeDirectory(directory);

            Path target =
                    directory.resolve(fileName)
                            .normalize();

            if (!target.startsWith(uploadRoot)) {

                throw new BadRequestException(
                        "Đường dẫn upload không hợp lệ"
                );
            }

            // Ghi vào file tạm trước.
            // Tránh lưu ảnh chưa hoàn chỉnh.

            temporaryFile =
                    Files.createTempFile(

                            directory,

                            ".upload-",

                            ".tmp"
                    );

            Files.write(
                    temporaryFile,
                    image.bytes()
            );

            // Không ghi đè file đã tồn tại.

            Files.move(
                    temporaryFile,
                    target
            );

            return "/uploads/"

                    + category

                    + "/"

                    + entityId

                    + "/"

                    + fileName;

        } catch (IOException exception) {

            logger.warn(
                    "Local image upload failed"
            );

            throw new BadRequestException(
                    "Không thể lưu ảnh"
            );

        } finally {

            if (temporaryFile != null) {

                try {

                    Files.deleteIfExists(
                            temporaryFile
                    );

                } catch (IOException exception) {

                    logger.warn(
                            "Temporary image cleanup failed"
                    );
                }
            }
        }
    }

    // =====================================================
    // SAFE DIRECTORY
    // =====================================================

    private void ensureSafeDirectory(
            Path directory
    ) throws IOException {

        Path normalized =
                directory.toAbsolutePath()
                        .normalize();

        if (!normalized.startsWith(uploadRoot)) {

            throw new BadRequestException(
                    "Đường dẫn lưu ảnh không hợp lệ"
            );
        }

        if (
                !Files.exists(
                        normalized,
                        LinkOption.NOFOLLOW_LINKS
                )
        ) {

            try {

                Files.createDirectory(normalized);

            } catch (
                    java.nio.file.FileAlreadyExistsException
                    ignored
            ) {
                // Request khác có thể vừa tạo thư mục.
            }
        }

        if (
                Files.isSymbolicLink(normalized)

                || !Files.isDirectory(
                        normalized,
                        LinkOption.NOFOLLOW_LINKS
                )

                || !normalized.toRealPath()
                        .startsWith(uploadRoot)
        ) {

            throw new BadRequestException(
                    "Thư mục lưu ảnh không hợp lệ"
            );
        }
    }

    // =====================================================
    // DELETE IMAGE
    // =====================================================

    public void delete(
            String imageUrl
    ) {

        if (isBlank(imageUrl)) {

            return;
        }

        if (
                imageUrl.startsWith(
                        "https://res.cloudinary.com/"
                )
        ) {

            deleteCloudinary(imageUrl);

            return;
        }

        deleteLocal(imageUrl);
    }

    // =====================================================
    // DELETE CLOUDINARY
    // =====================================================

    private void deleteCloudinary(
            String imageUrl
    ) {

        if (cloudinary == null) {

            return;
        }

        String publicId =
                extractCloudinaryPublicId(
                        imageUrl
                );

        if (publicId == null) {

            return;
        }

        try {

            cloudinary.uploader().destroy(

                    publicId,

                    ObjectUtils.asMap(

                            "resource_type",
                            "image",

                            "invalidate",
                            true
                    )
            );

        } catch (Exception exception) {

            logger.warn(
                    "Cloudinary image deletion failed"
            );
        }
    }

    // =====================================================
    // DELETE LOCAL
    // =====================================================

    private void deleteLocal(
            String imageUrl
    ) {

        if (!imageUrl.startsWith("/uploads/")) {

            return;
        }

        String relative =
                imageUrl.substring(
                        "/uploads/".length()
                );

        String[] parts =
                relative.split("/", -1);

        if (
                parts.length != 3

                || !ALLOWED_CATEGORIES.contains(
                        parts[0]
                )

                || !parts[1].matches("[1-9][0-9]*")

                || !isGeneratedImageName(parts[2])
        ) {

            return;
        }

        Path target =
                uploadRoot.resolve(relative)
                        .normalize();

        if (!target.startsWith(uploadRoot)) {

            return;
        }

        try {

            if (
                    !Files.exists(
                            target,
                            LinkOption.NOFOLLOW_LINKS
                    )
            ) {

                return;
            }

            if (
                    Files.isSymbolicLink(target)

                    || !Files.isRegularFile(
                            target,
                            LinkOption.NOFOLLOW_LINKS
                    )

                    || !target.toRealPath()
                            .startsWith(uploadRoot)

                    || !target.getParent()
                            .toRealPath()
                            .startsWith(uploadRoot)
            ) {

                return;
            }

            Files.deleteIfExists(target);

        } catch (IOException exception) {

            logger.warn(
                    "Local image deletion failed"
            );
        }
    }

    // =====================================================
    // NORMALIZE CATEGORY
    // =====================================================

    private String normalizeCategory(
            String category
    ) {

        if (isBlank(category)) {

            throw new BadRequestException(
                    "Danh mục ảnh không hợp lệ"
            );
        }

        String normalized =

                category.trim()
                        .toLowerCase(Locale.ROOT);

        if (
                !ALLOWED_CATEGORIES.contains(
                        normalized
                )
        ) {

            throw new BadRequestException(
                    "Danh mục ảnh không được phép"
            );
        }

        return normalized;
    }

    // =====================================================
    // CLOUDINARY URL VALIDATION
    // =====================================================

    private String cloudinaryUrlPrefix() {

        return "https://res.cloudinary.com/"

                + cloudName

                + "/image/upload/";
    }

    private String extractCloudinaryPublicId(
            String imageUrl
    ) {

        try {

            if (
                    !imageUrl.startsWith(
                            cloudinaryUrlPrefix()
                    )
            ) {

                return null;
            }

            URI uri = URI.create(imageUrl);

            if (
                    uri.getQuery() != null

                    || uri.getFragment() != null

                    || uri.getUserInfo() != null
            ) {

                return null;
            }

            String path =

                    imageUrl.substring(

                            cloudinaryUrlPrefix()
                                    .length()
                    );

            // Loại bỏ version Cloudinary.

            path = path.replaceFirst(
                    "^v[0-9]+/",
                    ""
            );

            String[] parts =
                    path.split("/", -1);

            if (
                    parts.length != 4

                    || !"gdbds".equals(parts[0])

                    || !ALLOWED_CATEGORIES.contains(
                            parts[1]
                    )

                    || !parts[2].matches("[1-9][0-9]*")

                    || !isGeneratedImageName(parts[3])
            ) {

                return null;
            }

            int extensionIndex =
                    path.lastIndexOf('.');

            return path.substring(
                    0,
                    extensionIndex
            );

        } catch (RuntimeException exception) {

            return null;
        }
    }

    // =====================================================
    // GENERATED FILE NAME
    // =====================================================

    private boolean isGeneratedImageName(
            String fileName
    ) {

        return fileName.matches(

                UUID_PATTERN

                + "\\.(jpg|jpeg|png|webp)"
        );
    }

    private boolean isBlank(
            String value
    ) {

        return value == null
                || value.isBlank();
    }
}
