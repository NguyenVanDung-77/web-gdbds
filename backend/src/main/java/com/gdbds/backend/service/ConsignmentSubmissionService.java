package com.gdbds.backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.gdbds.backend.dto.request.ConsignmentSubmitRequest;
import com.gdbds.backend.dto.response.ConsignmentSubmitResponse;

import com.gdbds.backend.entity.Consignment;
import com.gdbds.backend.entity.ConsignmentImage;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.PropertyType;
import com.gdbds.backend.entity.User;

import com.gdbds.backend.enums.ConsignmentStatus;

import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.ResourceNotFoundException;

import com.gdbds.backend.repository.ConsignmentImageRepository;
import com.gdbds.backend.repository.ConsignmentRepository;
import com.gdbds.backend.repository.ProjectRepository;
import com.gdbds.backend.repository.PropertyTypeRepository;
import com.gdbds.backend.repository.UserRepository;


@Service
public class ConsignmentSubmissionService {

    private static final int MAX_IMAGES = 20;

    private static final long MAX_IMAGE_SIZE =
            10L
                    * 1024
                    * 1024;


    private final ConsignmentRepository
            consignmentRepository;

    private final ConsignmentImageRepository
            consignmentImageRepository;

    private final PropertyTypeRepository
            propertyTypeRepository;

    private final ProjectRepository
            projectRepository;

    private final UserRepository
            userRepository;

    private final CurrentUserService
            currentUserService;

    private final ConsignmentMailService
            consignmentMailService;


    private final Path uploadRoot;


    public ConsignmentSubmissionService(
            ConsignmentRepository consignmentRepository,
            ConsignmentImageRepository consignmentImageRepository,
            PropertyTypeRepository propertyTypeRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            CurrentUserService currentUserService,
            ConsignmentMailService consignmentMailService,

            @Value("${app.upload.dir:uploads}")
            String uploadDir
    ) {

        this.consignmentRepository =
                consignmentRepository;

        this.consignmentImageRepository =
                consignmentImageRepository;

        this.propertyTypeRepository =
                propertyTypeRepository;

        this.projectRepository =
                projectRepository;

        this.userRepository =
                userRepository;

        this.currentUserService =
                currentUserService;

        this.consignmentMailService =
                consignmentMailService;


        this.uploadRoot =
                Path.of(
                        uploadDir
                )
                        .toAbsolutePath()
                        .normalize();
    }


    // =====================================================
    // USER SUBMIT CONSIGNMENT
    // =====================================================

    @Transactional
    public ConsignmentSubmitResponse submit(
            ConsignmentSubmitRequest request
    ) {

        // =================================================
        // 1. LẤY USER ĐANG ĐĂNG NHẬP TỪ JWT
        // =================================================

        User currentUser =
                currentUserService
                        .getCurrentUser();


        /*
         * Điều này áp dụng cho cả:
         *
         * 1. User đăng ký email/password
         *
         * 2. User đăng nhập bằng Google
         *
         * Vì cuối cùng cả hai đều nằm
         * trong bảng users.
         */


        // =================================================
        // 2. KIỂM TRA FILE ẢNH
        // =================================================

        MultipartFile[] files =
                request.getFiles();


        validateImages(
                files
        );


        // =================================================
        // 3. PROPERTY TYPE
        // =================================================

        PropertyType propertyType =
                propertyTypeRepository
                        .findById(
                                request.getPropertyTypeId()
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy loại bất động sản"
                                        )
                        );


        // =================================================
        // 4. PROJECT
        // =================================================

        Project project =
                null;


        if (
                request.getProjectId()
                        != null
        ) {

            project =
                    projectRepository
                            .findById(
                                    request.getProjectId()
                            )
                            .orElseThrow(
                                    () ->
                                            new ResourceNotFoundException(
                                                    "Không tìm thấy dự án"
                                            )
                            );
        }


        // =================================================
        // 5. SỐ ĐIỆN THOẠI
        // =================================================

        String phone =
                trimToNull(
                        request.getPhone()
                );


        /*
         * Nếu form không nhập SĐT,
         * lấy từ tài khoản.
         */
        if (phone == null) {

            phone =
                    trimToNull(
                            currentUser
                                    .getPhone()
                    );
        }


        /*
         * Google Login thông thường
         * không cung cấp số điện thoại.
         *
         * Nên nếu tài khoản chưa có,
         * user bắt buộc nhập lúc ký gửi.
         */
        if (phone == null) {

            throw new BadRequestException(
                    "Vui lòng nhập số điện thoại liên hệ"
            );
        }


        /*
         * Nếu tài khoản chưa có phone,
         * lưu luôn SĐT user vừa nhập.
         */
        if (
                currentUser.getPhone()
                        == null
                ||
                currentUser.getPhone()
                        .isBlank()
        ) {

            currentUser.setPhone(
                    phone
            );


            userRepository.save(
                    currentUser
            );
        }


        // =================================================
        // 6. TÊN KHÁCH HÀNG
        // =================================================

        String fullName =
                trimToNull(
                        request.getFullName()
                );


        if (fullName == null) {

            fullName =
                    currentUser
                            .getFullName();
        }


        if (
                fullName == null
                ||
                fullName.isBlank()
        ) {

            throw new BadRequestException(
                    "Vui lòng nhập họ tên"
            );
        }


        // =================================================
        // 7. EMAIL
        //
        // RẤT QUAN TRỌNG:
        //
        // KHÔNG tin email frontend gửi lên.
        //
        // LOCAL:
        // users.email = email lúc đăng ký
        //
        // GOOGLE:
        // users.email = Gmail Google
        //
        // =================================================

        String accountEmail =
                currentUser
                        .getEmail();


        if (
                accountEmail == null
                ||
                accountEmail.isBlank()
        ) {

            throw new BadRequestException(
                    "Tài khoản chưa có email"
            );
        }


        accountEmail =
                accountEmail
                        .trim()
                        .toLowerCase(
                                Locale.ROOT
                        );


        // =================================================
        // 8. TẠO CONSIGNMENT
        // =================================================

        Consignment consignment =
                new Consignment();


        /*
         * Liên kết hồ sơ với User đã submit.
         */
        consignment.setSubmittedBy(
                currentUser
        );


        consignment.setFullName(
                fullName.trim()
        );


        consignment.setPhone(
                phone
        );


        /*
         * Luôn dùng email của account.
         *
         * Không dùng request.getEmail().
         */
        consignment.setEmail(
                accountEmail
        );


        consignment.setTitle(
                requireText(
                        request.getTitle(),
                        "Vui lòng nhập tiêu đề bất động sản"
                )
        );


        if (
                request.getTransactionType()
                        == null
        ) {

            throw new BadRequestException(
                    "Vui lòng chọn nhu cầu bán hoặc cho thuê"
            );
        }


        consignment.setTransactionType(
                request.getTransactionType()
        );


        consignment.setPropertyType(
                propertyType
        );


        consignment.setProject(
                project
        );


        consignment.setAddress(
                trimToNull(
                        request.getAddress()
                )
        );


        consignment.setExpectedPrice(
                request.getExpectedPrice()
        );


        consignment.setArea(
                request.getArea()
        );


        consignment.setBedrooms(
                request.getBedrooms()
        );


        consignment.setBathrooms(
                request.getBathrooms()
        );


        consignment.setDirection(
                request.getDirection()
        );


        consignment.setFurnitureStatus(
                request.getFurnitureStatus()
        );


        consignment.setLegalStatus(
                request.getLegalStatus()
        );


        consignment.setDescription(
                trimToNull(
                        request.getDescription()
                )
        );


        // =================================================
        // HỒ SƠ MỚI
        // =================================================

        consignment.setStatus(
                ConsignmentStatus.NEW
        );


        /*
         * Chưa Agent nào nhận.
         */
        consignment.setAssignedAgent(
                null
        );


        consignment.setClaimedAt(
                null
        );


        consignment.setCompletedAt(
                null
        );


        consignment.setConvertedProperty(
                null
        );


        // =================================================
        // 9. SAVE CONSIGNMENT
        // =================================================

        Consignment savedConsignment =
                consignmentRepository.save(
                        consignment
                );


        /*
         * Flush để chắc chắn có ID
         * trước khi tạo thư mục ảnh.
         */
        consignmentRepository.flush();


        // =================================================
        // 10. SAVE IMAGES
        // =================================================

        List<Path> savedPhysicalFiles =
                new ArrayList<>();


        try {

            saveImages(
                    savedConsignment,
                    files,
                    savedPhysicalFiles
            );

        } catch (RuntimeException exception) {

            deletePhysicalFiles(
                    savedPhysicalFiles
            );

            throw exception;
        }


        // =================================================
        // 11. GỬI GMAIL CHO TẤT CẢ AGENT
        //
        // Email lỗi KHÔNG được rollback hồ sơ.
        //
        // User đã gửi thành công thì dữ liệu
        // vẫn phải tồn tại.
        // =================================================

        try {

            consignmentMailService
                    .notifyAllAgents(
                            savedConsignment
                    );

        } catch (Exception exception) {

            System.err.println(
                    "[CONSIGNMENT MAIL] "
                            + exception.getMessage()
            );
        }


        // =================================================
        // 12. RESPONSE
        // =================================================

        return new ConsignmentSubmitResponse(

                savedConsignment
                        .getId(),

                savedConsignment
                        .getStatus(),

                "Gửi ký gửi thành công. "
                        + "Hồ sơ đã được chuyển tới đội ngũ Agent."
        );
    }


    // =====================================================
    // SAVE IMAGES
    // =====================================================

    private void saveImages(
            Consignment consignment,
            MultipartFile[] files,
            List<Path> savedPhysicalFiles
    ) {

        Path consignmentDirectory =
                uploadRoot
                        .resolve(
                                "consignments"
                        )
                        .resolve(
                                String.valueOf(
                                        consignment.getId()
                                )
                        )
                        .normalize();


        /*
         * Chống path traversal.
         */
        if (
                !consignmentDirectory
                        .startsWith(
                                uploadRoot
                        )
        ) {

            throw new BadRequestException(
                    "Đường dẫn upload không hợp lệ"
            );
        }


        try {

            Files.createDirectories(
                    consignmentDirectory
            );

        } catch (IOException exception) {

            throw new BadRequestException(
                    "Không thể tạo thư mục lưu ảnh"
            );
        }


        for (
                int index = 0;
                index < files.length;
                index++
        ) {

            MultipartFile file =
                    files[index];


            String extension =
                    getExtension(
                            file
                    );


            String fileName =
                    UUID.randomUUID()
                            .toString()
                            .replace(
                                    "-",
                                    ""
                            )
                            + "."
                            + extension;


            Path destination =
                    consignmentDirectory
                            .resolve(
                                    fileName
                            )
                            .normalize();


            if (
                    !destination
                            .startsWith(
                                    consignmentDirectory
                            )
            ) {

                throw new BadRequestException(
                        "Tên file không hợp lệ"
                );
            }


            try {

                Files.copy(
                        file.getInputStream(),
                        destination,
                        StandardCopyOption.REPLACE_EXISTING
                );

            } catch (IOException exception) {

                throw new BadRequestException(
                        "Không thể lưu ảnh "
                                + file.getOriginalFilename()
                );
            }


            savedPhysicalFiles.add(
                    destination
            );


            String imageUrl =
                    "/uploads/consignments/"
                            + consignment.getId()
                            + "/"
                            + fileName;


            ConsignmentImage image =
                    new ConsignmentImage();


            image.setConsignment(
                    consignment
            );


            image.setImageUrl(
                    imageUrl
            );


            image.setAltText(
                    trimToNull(
                            file.getOriginalFilename()
                    )
            );


            image.setSortOrder(
                    index
            );


            consignmentImageRepository
                    .save(
                            image
                    );
        }
    }


    // =====================================================
    // VALIDATE IMAGES
    // =====================================================

    private void validateImages(
            MultipartFile[] files
    ) {

        if (
                files == null
                ||
                files.length == 0
        ) {

            throw new BadRequestException(
                    "Vui lòng tải lên ít nhất 1 ảnh bất động sản"
            );
        }


        if (
                files.length
                        > MAX_IMAGES
        ) {

            throw new BadRequestException(
                    "Chỉ được tải tối đa "
                            + MAX_IMAGES
                            + " ảnh"
            );
        }


        for (MultipartFile file : files) {

            validateImage(
                    file
            );
        }
    }


    private void validateImage(
            MultipartFile file
    ) {

        if (
                file == null
                ||
                file.isEmpty()
        ) {

            throw new BadRequestException(
                    "Có file ảnh trống"
            );
        }


        if (
                file.getSize()
                        > MAX_IMAGE_SIZE
        ) {

            throw new BadRequestException(
                    "Mỗi ảnh chỉ được tối đa 10MB"
            );
        }


        String contentType =
                file.getContentType();


        if (
                contentType == null
                ||
                (
                    !contentType.equalsIgnoreCase(
                            "image/jpeg"
                    )
                    &&
                    !contentType.equalsIgnoreCase(
                            "image/png"
                    )
                    &&
                    !contentType.equalsIgnoreCase(
                            "image/webp"
                    )
                )
        ) {

            throw new BadRequestException(
                    "Chỉ hỗ trợ ảnh JPG, PNG hoặc WEBP"
            );
        }
    }


    // =====================================================
    // GET EXTENSION
    // =====================================================

    private String getExtension(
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


    // =====================================================
    // DELETE FILE IF ERROR
    // =====================================================

    private void deletePhysicalFiles(
            List<Path> paths
    ) {

        for (Path path : paths) {

            try {

                Files.deleteIfExists(
                        path
                );

            } catch (IOException ignored) {

                // Không làm che lỗi chính.
            }
        }
    }


    // =====================================================
    // REQUIRE TEXT
    // =====================================================

    private String requireText(
            String value,
            String message
    ) {

        String result =
                trimToNull(
                        value
                );


        if (result == null) {

            throw new BadRequestException(
                    message
            );
        }


        return result;
    }


    // =====================================================
    // TRIM STRING
    // =====================================================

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