package com.gdbds.backend.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.AssignAgentRequest;
import com.gdbds.backend.dto.request.InquiryCreateRequest;
import com.gdbds.backend.dto.request.InquiryStatusUpdateRequest;
import com.gdbds.backend.dto.response.InquiryResponse;
import com.gdbds.backend.entity.Inquiry;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.InquiryStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.InquiryRepository;
import com.gdbds.backend.repository.PropertyRepository;
import com.gdbds.backend.repository.UserRepository;


@Service
public class InquiryService {

    // =====================================================
    // REPOSITORIES
    // =====================================================

    private final InquiryRepository
            inquiryRepository;

    private final PropertyRepository
            propertyRepository;

    private final UserRepository
            userRepository;


    // =====================================================
    // SERVICES
    // =====================================================

    private final InquiryMailService
            inquiryMailService;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public InquiryService(

            InquiryRepository inquiryRepository,

            PropertyRepository propertyRepository,

            UserRepository userRepository,

            InquiryMailService inquiryMailService

    ) {

        this.inquiryRepository =
                inquiryRepository;

        this.propertyRepository =
                propertyRepository;

        this.userRepository =
                userRepository;

        this.inquiryMailService =
                inquiryMailService;
    }


    // =====================================================
    // CREATE KHÔNG CÓ AUTHENTICATION
    //
    // Giữ lại để code cũ nếu có vẫn compile.
    // =====================================================

    @Transactional
    public InquiryResponse create(
            InquiryCreateRequest request
    ) {

        return createInquiry(
                request,
                null
        );
    }


    // =====================================================
    // USER GỬI YÊU CẦU TƯ VẤN
    //
    // Controller hiện tại sẽ gọi method này.
    //
    // Nếu USER đã đăng nhập:
    //      inquiry.user = USER hiện tại
    //
    // Nếu chưa đăng nhập:
    //      inquiry.user = null
    // =====================================================

    @Transactional
    public InquiryResponse create(

            InquiryCreateRequest request,

            Authentication authentication

    ) {

        return createInquiry(
                request,
                authentication
        );
    }


    // =====================================================
    // CREATE INTERNAL
    // =====================================================

    private InquiryResponse createInquiry(

            InquiryCreateRequest request,

            Authentication authentication

    ) {

        // =================================================
        // 1. KIỂM TRA PROPERTY
        // =================================================

        Property property =
                resolvePublicProperty(
                        request.propertyId()
                );


        // =================================================
        // 2. TẠO INQUIRY
        // =================================================

        Inquiry inquiry =
                new Inquiry();


        inquiry.setProperty(
                property
        );


        // =================================================
        // 3. USER ĐANG ĐĂNG NHẬP
        // =================================================

        User currentUser =
                resolveOptionalCurrentUser(
                        authentication
                );


        inquiry.setUser(
                currentUser
        );


        // =================================================
        // 4. THÔNG TIN KHÁCH HÀNG
        // =================================================

        inquiry.setFullName(
                request
                        .fullName()
                        .trim()
        );


        inquiry.setPhone(
                request
                        .phone()
                        .trim()
        );


        inquiry.setEmail(
                trimToNull(
                        request.email()
                )
        );


        inquiry.setMessage(
                trimToNull(
                        request.message()
                )
        );


        // =================================================
        // 5. WORKFLOW BAN ĐẦU
        // =================================================

        inquiry.setStatus(
                InquiryStatus.NEW
        );


        inquiry.setAssignedAgent(
                null
        );


        inquiry.setClaimedAt(
                null
        );


        inquiry.setCompletedAt(
                null
        );


        // =================================================
        // 6. LƯU DATABASE
        //
        // Dùng saveAndFlush để chắc chắn Inquiry đã có ID
        // trước khi tạo nội dung Gmail.
        // =================================================

        Inquiry saved =
                inquiryRepository
                        .saveAndFlush(
                                inquiry
                        );


        // =================================================
        // 7. GỬI GMAIL CHO TẤT CẢ AGENT ACTIVE
        //
        // Mail lỗi KHÔNG được làm mất Inquiry của khách.
        // InquiryMailService cũng tự xử lý lỗi từng Agent.
        // =================================================

        try {

            inquiryMailService
                    .notifyAllAgents(
                            saved
                    );

        } catch (
                Exception exception
        ) {

            System.err.println(
                    "[INQUIRY MAIL] Không thể gửi thông báo cho Agent: "
                            + exception.getMessage()
            );
        }


        // =================================================
        // 8. RESPONSE
        // =================================================

        return toResponse(
                saved
        );
    }


    // =====================================================
    // GET ALL
    //
    // Giữ để tương thích code cũ.
    //
    // Giao diện Agent chính thức sẽ dùng AgentInquiryService.
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public List<InquiryResponse> getAll(
            InquiryStatus status
    ) {

        List<Inquiry> inquiries;


        if (
                status == null
        ) {

            inquiries =
                    inquiryRepository
                            .findAllByOrderByCreatedAtDesc();

        } else {

            inquiries =
                    inquiryRepository
                            .findAllByStatusOrderByCreatedAtDesc(
                                    status
                            );
        }


        return inquiries
                .stream()
                .map(
                        this::toResponse
                )
                .toList();
    }


    // =====================================================
    // GET DETAIL
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public InquiryResponse getById(
            Long id
    ) {

        return toResponse(
                findEntity(
                        id
                )
        );
    }


    // =====================================================
    // LEGACY UPDATE STATUS
    //
    // Giữ để code cũ nếu có không lỗi compile.
    //
    // Workflow Agent chính thức KHÔNG sử dụng method này
    // để chốt Property.
    // =====================================================

    @Transactional
    public InquiryResponse updateStatus(

            Long id,

            InquiryStatusUpdateRequest request

    ) {

        Inquiry inquiry =
                findEntity(
                        id
                );


        if (
                request.status()
                        == null
        ) {

            throw new BadRequestException(
                    "Trạng thái yêu cầu tư vấn không được để trống"
            );
        }


        inquiry.setStatus(
                request.status()
        );


        if (
                request.status()
                        == InquiryStatus.CLOSED

                        ||

                request.status()
                        == InquiryStatus.CANCELLED
        ) {

            inquiry.setCompletedAt(
                    LocalDateTime.now()
            );
        }


        return toResponse(
                inquiryRepository
                        .save(
                                inquiry
                        )
        );
    }


    // =====================================================
    // LEGACY ASSIGN AGENT
    //
    // Giữ để code cũ không lỗi compile.
    //
    // Workflow mới dùng:
    //
    // AgentInquiryService.claim(...)
    // =====================================================

    @Transactional
    public InquiryResponse assignAgent(

            Long id,

            AssignAgentRequest request

    ) {

        Inquiry inquiry =
                findEntity(
                        id
                );


        User agent =
                resolveAgent(
                        request.agentId()
                );


        inquiry.setAssignedAgent(
                agent
        );


        if (
                inquiry.getClaimedAt()
                        == null
        ) {

            inquiry.setClaimedAt(
                    LocalDateTime.now()
            );
        }


        if (
                inquiry.getStatus()
                        == InquiryStatus.NEW
        ) {

            inquiry.setStatus(
                    InquiryStatus.CONTACTED
            );
        }


        return toResponse(
                inquiryRepository
                        .save(
                                inquiry
                        )
        );
    }


    // =====================================================
    // FIND INQUIRY
    // =====================================================

    private Inquiry findEntity(
            Long id
    ) {

        return inquiryRepository
                .findById(
                        id
                )
                .orElseThrow(
                        () ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy yêu cầu tư vấn có id = "
                                                + id
                                )
                );
    }


    // =====================================================
    // KIỂM TRA PROPERTY PUBLIC
    //
    // Chỉ:
    //
    // AVAILABLE
    // RESERVED
    //
    // mới được gửi yêu cầu.
    //
    // SOLD / RENTED / HIDDEN bị chặn.
    // =====================================================

    private Property resolvePublicProperty(
            Long propertyId
    ) {

        if (
                propertyId == null
        ) {

            throw new BadRequestException(
                    "Vui lòng chọn bất động sản cần tư vấn"
            );
        }


        Property property =
                propertyRepository
                        .findById(
                                propertyId
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy bất động sản có id = "
                                                        + propertyId
                                        )
                        );


        if (
                property.getDeletedAt()
                        != null
        ) {

            throw new ResourceNotFoundException(
                    "Bất động sản không tồn tại"
            );
        }


        if (
                property.getStatus()
                        != PropertyStatus.AVAILABLE

                        &&

                property.getStatus()
                        != PropertyStatus.RESERVED
        ) {

            throw new BadRequestException(
                    "Bất động sản này hiện không còn nhận yêu cầu tư vấn"
            );
        }


        return property;
    }


    // =====================================================
    // USER HIỆN TẠI
    //
    // JWT authentication.getName() hiện đang chứa email.
    //
    // Có login:
    //      return User
    //
    // Không login:
    //      return null
    // =====================================================

    private User resolveOptionalCurrentUser(
            Authentication authentication
    ) {

        if (
                authentication == null
                        ||
                !authentication.isAuthenticated()
        ) {

            return null;
        }


        String username =
                authentication.getName();


        if (
                username == null
                        ||
                username.isBlank()
                        ||
                username.equalsIgnoreCase(
                        "anonymousUser"
                )
        ) {

            return null;
        }


        return userRepository
                .findByEmailIgnoreCase(
                        username.trim()
                )
                .orElse(
                        null
                );
    }


    // =====================================================
    // RESOLVE AGENT
    //
    // Chỉ phục vụ method assignAgent cũ.
    // =====================================================

    private User resolveAgent(
            Long agentId
    ) {

        if (
                agentId == null
        ) {

            throw new BadRequestException(
                    "Agent không được để trống"
            );
        }


        User user =
                userRepository
                        .findById(
                                agentId
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy nhân viên có id = "
                                                        + agentId
                                        )
                        );


        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new BadRequestException(
                    "Tài khoản nhân viên đang bị khóa"
            );
        }


        if (
                user.getRole()
                        != Role.AGENT

                        &&

                user.getRole()
                        != Role.ADMIN
        ) {

            throw new BadRequestException(
                    "Tài khoản được chọn không phải AGENT hoặc ADMIN"
            );
        }


        return user;
    }


    // =====================================================
    // ENTITY -> RESPONSE
    // =====================================================

    private InquiryResponse toResponse(
            Inquiry inquiry
    ) {

        // =================================================
        // PROPERTY DATA
        // =================================================

        Long propertyId =
                null;

        String propertyCode =
                null;

        String propertyTitle =
                null;

        String propertySlug =
                null;

        String propertyAddress =
                null;

        TransactionType transactionType =
                null;

        BigDecimal propertyPrice =
                null;

        String propertyCurrency =
                null;

        PropertyStatus propertyStatus =
                null;


        if (
                inquiry.getProperty()
                        != null
        ) {

            Property property =
                    inquiry.getProperty();


            propertyId =
                    property.getId();


            propertyCode =
                    property.getCode();


            propertyTitle =
                    property.getTitle();


            propertySlug =
                    property.getSlug();


            propertyAddress =
                    property.getAddress();


            transactionType =
                    property.getTransactionType();


            propertyPrice =
                    property.getPrice();


            propertyCurrency =
                    property.getCurrency();


            propertyStatus =
                    property.getStatus();
        }


        // =================================================
        // USER
        // =================================================

        Long userId =
                null;


        if (
                inquiry.getUser()
                        != null
        ) {

            userId =
                    inquiry
                            .getUser()
                            .getId();
        }


        // =================================================
        // ASSIGNED AGENT
        // =================================================

        Long assignedAgentId =
                null;

        String assignedAgentName =
                null;


        if (
                inquiry.getAssignedAgent()
                        != null
        ) {

            assignedAgentId =
                    inquiry
                            .getAssignedAgent()
                            .getId();


            assignedAgentName =
                    inquiry
                            .getAssignedAgent()
                            .getFullName();
        }


        // =================================================
        // RESPONSE
        // =================================================

        return new InquiryResponse(

                // INQUIRY
                inquiry.getId(),


                // PROPERTY
                propertyId,

                propertyCode,

                propertyTitle,

                propertySlug,

                propertyAddress,

                transactionType,

                propertyPrice,

                propertyCurrency,

                propertyStatus,


                // USER
                userId,


                // CUSTOMER
                inquiry.getFullName(),

                inquiry.getPhone(),

                inquiry.getEmail(),

                inquiry.getMessage(),


                // WORKFLOW
                inquiry.getStatus(),


                // AGENT
                assignedAgentId,

                assignedAgentName,


                // WORKFLOW TIME
                inquiry.getClaimedAt(),

                inquiry.getCompletedAt(),


                // SYSTEM TIME
                inquiry.getCreatedAt(),

                inquiry.getUpdatedAt()
        );
    }


    // =====================================================
    // STRING HELPER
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