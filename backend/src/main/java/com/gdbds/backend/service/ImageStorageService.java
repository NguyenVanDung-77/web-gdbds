package com.gdbds.backend.service;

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

    public ImageStorageService(
            @Value("${app.upload.dir:uploads}")
            String uploadDir
    ) {

        this.uploadRoot =
                Paths.get(uploadDir)
                        .toAbsolutePath()
                        .normalize();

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

    public String store(
            MultipartFile file,
            String category,
            Long entityId
    ) {

        validate(file);

        String extension =
                resolveExtension(file);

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

    public void delete(
            String imageUrl
    ) {

        if (
                imageUrl == null
                        ||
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
                !ALLOWED_CONTENT_TYPES.contains(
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

    private String resolveExtension(
            MultipartFile file
    ) {

        String contentType =
                file.getContentType();

        if (
                "image/png".equalsIgnoreCase(
                        contentType
                )
        ) {
            return "png";
        }

        if (
                "image/webp".equalsIgnoreCase(
                        contentType
                )
        ) {
            return "webp";
        }

        return "jpg";
    }
}