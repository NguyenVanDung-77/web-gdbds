package com.gdbds.backend.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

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
            10L * 1024L * 1024L;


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

    private final ImageStorageService
            imageStorageService;


    public ConsignmentSubmissionService(

            ConsignmentRepository consignmentRepository,

            ConsignmentImageRepository consignmentImageRepository,

            PropertyTypeRepository propertyTypeRepository,

            ProjectRepository projectRepository,

            UserRepository userRepository,

            CurrentUserService currentUserService,

            ConsignmentMailService consignmentMailService,

            ImageStorageService imageStorageService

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

        this.imageStorageService =
                imageStorageService;
    }


    // =====================================================
    // USER SUBMIT CONSIGNMENT
    // =====================================================

    @Transactional
    public ConsignmentSubmitResponse submit(
            ConsignmentSubmitRequest request
    ) {

        // =================================================
        // 1. USER HIỆN TẠI
        // =================================================

        User currentUser =
                currentUserService
                        .getCurrentUser();


        // =================================================
        // 2. KIỂM TRA ẢNH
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
        // 5. PHONE
        // =================================================

        String phone =
                trimToNull(
                        request.getPhone()
                );

        if (phone == null) {

            phone =
                    trimToNull(
                            currentUser
                                    .getPhone()
                    );
        }

        if (phone == null) {

            throw new BadRequestException(
                    "Vui lòng nhập số điện thoại liên hệ"
            );
        }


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
        // 6. FULL NAME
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
        // 8. CREATE CONSIGNMENT
        // =================================================

        Consignment consignment =
                new Consignment();

        consignment.setSubmittedBy(
                currentUser
        );

        consignment.setFullName(
                fullName.trim()
        );

        consignment.setPhone(
                phone
        );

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
        // 9. INITIAL STATUS
        // =================================================

        consignment.setStatus(
                ConsignmentStatus.NEW
        );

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
        // 10. SAVE CONSIGNMENT
        // =================================================

        Consignment savedConsignment =
                consignmentRepository.save(
                        consignment
                );

        /*
         * Cần ID trước khi upload ảnh,
         * vì ID được dùng trong folder Cloudinary.
         */
        consignmentRepository.flush();


        // =================================================
        // 11. SAVE IMAGES
        // =================================================

        List<String> uploadedImageUrls =
                new ArrayList<>();

        try {

            saveImages(
                    savedConsignment,
                    files,
                    uploadedImageUrls
            );

        } catch (RuntimeException exception) {

            /*
             * Nếu một ảnh lỗi giữa chừng,
             * xóa các ảnh đã upload trước đó.
             */
            deleteUploadedImages(
                    uploadedImageUrls
            );

            throw exception;
        }


        // =================================================
        // 12. SEND EMAIL
        //
        // Mail lỗi không rollback hồ sơ.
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
        // 13. RESPONSE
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

            List<String> uploadedImageUrls

    ) {

        for (
                int index = 0;
                index < files.length;
                index++
        ) {

            MultipartFile file =
                    files[index];


            /*
             * ImageStorageService sẽ tự quyết định:
             *
             * Localhost:
             * -> backend/uploads
             *
             * Render:
             * -> Cloudinary
             */
            String imageUrl =
                    imageStorageService.store(
                            file,
                            "consignments",
                            consignment.getId()
                    );


            uploadedImageUrls.add(
                    imageUrl
            );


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
    // DELETE UPLOADED IMAGES IF ERROR
    // =====================================================

    private void deleteUploadedImages(
            List<String> imageUrls
    ) {

        for (String imageUrl : imageUrls) {

            try {

                imageStorageService.delete(
                        imageUrl
                );

            } catch (Exception ignored) {

                /*
                 * Không che lỗi nghiệp vụ chính.
                 */
            }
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