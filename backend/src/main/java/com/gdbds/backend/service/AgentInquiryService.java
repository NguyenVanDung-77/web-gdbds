package com.gdbds.backend.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
public class AgentInquiryService {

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
    // CONSTRUCTOR
    // =====================================================

    public AgentInquiryService(

            InquiryRepository inquiryRepository,

            PropertyRepository propertyRepository,

            UserRepository userRepository

    ) {

        this.inquiryRepository =
                inquiryRepository;

        this.propertyRepository =
                propertyRepository;

        this.userRepository =
                userRepository;
    }


    // =====================================================
    // DANH SÁCH YÊU CẦU TƯ VẤN
    //
    // Agent nào cũng được xem để biết:
    //
    // - yêu cầu nào mới
    // - yêu cầu nào đang được xử lý
    // - Agent nào đang phụ trách
    // - yêu cầu nào đã hoàn tất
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
    // CHI TIẾT YÊU CẦU
    // =====================================================

    @Transactional(
            readOnly = true
    )
    public InquiryResponse getById(
            Long id
    ) {

        Inquiry inquiry =
                inquiryRepository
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


        return toResponse(
                inquiry
        );
    }


    // =====================================================
    // AGENT TIẾP NHẬN
    //
    // NEW -> CONTACTED
    //
    // Agent nào bấm trước sẽ nhận được Inquiry.
    //
    // InquiryRepository.findByIdForUpdate()
    // sẽ khóa row để ngăn 2 Agent nhận cùng lúc.
    // =====================================================

    @Transactional
    public InquiryResponse claim(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        Inquiry inquiry =
                inquiryRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy yêu cầu tư vấn có id = "
                                                        + id
                                        )
                        );


        // =================================================
        // ĐÃ CÓ AGENT KHÁC NHẬN
        // =================================================

        if (
                inquiry.getAssignedAgent()
                        != null

                        &&

                !inquiry
                        .getAssignedAgent()
                        .getId()
                        .equals(
                                currentAgent.getId()
                        )
        ) {

            throw new BadRequestException(
                    "Yêu cầu này đang được Agent "
                            + inquiry
                                    .getAssignedAgent()
                                    .getFullName()
                            + " phụ trách"
            );
        }


        // =================================================
        // ĐÃ HOÀN TẤT
        // =================================================

        if (
                inquiry.getStatus()
                        == InquiryStatus.CLOSED
        ) {

            throw new BadRequestException(
                    "Yêu cầu tư vấn này đã hoàn tất"
            );
        }


        // =================================================
        // ĐÃ HỦY
        // =================================================

        if (
                inquiry.getStatus()
                        == InquiryStatus.CANCELLED
        ) {

            throw new BadRequestException(
                    "Yêu cầu tư vấn này đã bị hủy"
            );
        }


        // =================================================
        // CÙNG AGENT ĐÃ NHẬN TRƯỚC ĐÓ
        //
        // Cho phép trả về luôn thay vì báo lỗi.
        // =================================================

        if (
                inquiry.getAssignedAgent()
                        != null

                        &&

                inquiry
                        .getAssignedAgent()
                        .getId()
                        .equals(
                                currentAgent.getId()
                        )

                        &&

                (
                        inquiry.getStatus()
                                == InquiryStatus.CONTACTED

                        ||

                        inquiry.getStatus()
                                == InquiryStatus.APPOINTMENT
                )
        ) {

            return toResponse(
                    inquiry
            );
        }


        // =================================================
        // CHỈ NEW MỚI ĐƯỢC TIẾP NHẬN
        // =================================================

        if (
                inquiry.getStatus()
                        != InquiryStatus.NEW
        ) {

            throw new BadRequestException(
                    "Yêu cầu tư vấn hiện không thể tiếp nhận"
            );
        }


        // =================================================
        // KIỂM TRA PROPERTY VẪN CÒN
        // =================================================

        Property property =
                inquiry.getProperty();


        if (
                property == null
        ) {

            throw new BadRequestException(
                    "Yêu cầu tư vấn không có bất động sản"
            );
        }


        if (
                property.getDeletedAt()
                        != null
        ) {

            throw new BadRequestException(
                    "Bất động sản đã bị xóa"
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
                    "Bất động sản này hiện không còn khả dụng"
            );
        }


        // =================================================
        // NHẬN YÊU CẦU
        // =================================================

        inquiry.setAssignedAgent(
                currentAgent
        );


        inquiry.setClaimedAt(
                LocalDateTime.now()
        );


        inquiry.setStatus(
                InquiryStatus.CONTACTED
        );


        Inquiry saved =
                inquiryRepository
                        .saveAndFlush(
                                inquiry
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // ĐÁNH DẤU ĐÃ HẸN KHÁCH
    //
    // CONTACTED -> APPOINTMENT
    //
    // Chức năng này có thể dùng trên giao diện Agent
    // để biết khách đã được hẹn xem nhà / tư vấn trực tiếp.
    // =====================================================

    @Transactional
    public InquiryResponse markAppointment(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        Inquiry inquiry =
                inquiryRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy yêu cầu tư vấn có id = "
                                                        + id
                                        )
                        );


        ensureOwner(
                inquiry,
                currentAgent
        );


        if (
                inquiry.getStatus()
                        == InquiryStatus.APPOINTMENT
        ) {

            return toResponse(
                    inquiry
            );
        }


        if (
                inquiry.getStatus()
                        != InquiryStatus.CONTACTED
        ) {

            throw new BadRequestException(
                    "Chỉ yêu cầu đang tư vấn mới có thể chuyển sang trạng thái đã hẹn"
            );
        }


        inquiry.setStatus(
                InquiryStatus.APPOINTMENT
        );


        Inquiry saved =
                inquiryRepository
                        .saveAndFlush(
                                inquiry
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // ĐỒNG Ý GIAO BẤT ĐỘNG SẢN
    //
    // Đây là nghiệp vụ QUAN TRỌNG NHẤT.
    //
    // CONTACTED / APPOINTMENT
    //          ↓
    // Agent bấm "Đồng ý giao bất động sản"
    //          ↓
    //
    // SALE:
    //      Property.status = SOLD
    //
    // RENT:
    //      Property.status = RENTED
    //
    // Inquiry.status = CLOSED
    //
    // Sau đó Property không còn nằm trong API public,
    // nên USER khác không nhìn thấy nữa.
    //
    // Đồng thời Property được SELECT ... FOR UPDATE
    // để ngăn 2 Agent chốt cùng một căn.
    // =====================================================

    @Transactional
    public InquiryResponse complete(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        // =================================================
        // 1. LOCK INQUIRY
        // =================================================

        Inquiry inquiry =
                inquiryRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy yêu cầu tư vấn có id = "
                                                        + id
                                        )
                        );


        // =================================================
        // 2. KIỂM TRA AGENT SỞ HỮU
        // =================================================

        ensureOwner(
                inquiry,
                currentAgent
        );


        // =================================================
        // 3. NẾU ĐÃ CLOSED THÌ TRẢ VỀ
        // =================================================

        if (
                inquiry.getStatus()
                        == InquiryStatus.CLOSED
        ) {

            return toResponse(
                    inquiry
            );
        }


        // =================================================
        // 4. CANCELLED KHÔNG ĐƯỢC CHỐT
        // =================================================

        if (
                inquiry.getStatus()
                        == InquiryStatus.CANCELLED
        ) {

            throw new BadRequestException(
                    "Yêu cầu đã bị hủy nên không thể giao bất động sản"
            );
        }


        // =================================================
        // 5. CHỈ CONTACTED / APPOINTMENT ĐƯỢC CHỐT
        // =================================================

        if (
                inquiry.getStatus()
                        != InquiryStatus.CONTACTED

                        &&

                inquiry.getStatus()
                        != InquiryStatus.APPOINTMENT
        ) {

            throw new BadRequestException(
                    "Yêu cầu phải được Agent tiếp nhận trước khi giao bất động sản"
            );
        }


        // =================================================
        // 6. PROPERTY
        // =================================================

        if (
                inquiry.getProperty()
                        == null
        ) {

            throw new BadRequestException(
                    "Yêu cầu tư vấn không có bất động sản"
            );
        }


        Long propertyId =
                inquiry
                        .getProperty()
                        .getId();


        // =================================================
        // 7. LOCK PROPERTY
        //
        // Đây là lớp bảo vệ thứ hai.
        //
        // Hai Inquiry khác nhau có thể cùng trỏ tới
        // một Property.
        //
        // SELECT ... FOR UPDATE đảm bảo chỉ một Agent
        // chốt Property trước.
        // =================================================

        Property property =
                propertyRepository
                        .findByIdForUpdate(
                                propertyId
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy bất động sản có id = "
                                                        + propertyId
                                        )
                        );


        // =================================================
        // 8. PROPERTY ĐÃ XÓA
        // =================================================

        if (
                property.getDeletedAt()
                        != null
        ) {

            throw new BadRequestException(
                    "Bất động sản đã bị xóa"
            );
        }


        // =================================================
        // 9. PROPERTY ĐÃ ĐƯỢC GIAO CHO NGƯỜI KHÁC
        // =================================================

        if (
                property.getStatus()
                        != PropertyStatus.AVAILABLE

                        &&

                property.getStatus()
                        != PropertyStatus.RESERVED
        ) {

            throw new BadRequestException(
                    "Bất động sản này đã được giao hoặc hiện không còn khả dụng"
            );
        }


        // =================================================
        // 10. XÁC ĐỊNH SALE / RENT
        // =================================================

        TransactionType transactionType =
                property.getTransactionType();


        if (
                transactionType == null
        ) {

            throw new BadRequestException(
                    "Bất động sản chưa có loại giao dịch"
            );
        }


        // =================================================
        // 11. ẨN PROPERTY KHỎI USER
        //
        // SALE -> SOLD
        // RENT -> RENTED
        // =================================================

        if (
                transactionType
                        == TransactionType.SALE
        ) {

            property.setStatus(
                    PropertyStatus.SOLD
            );

        } else if (
                transactionType
                        == TransactionType.RENT
        ) {

            property.setStatus(
                    PropertyStatus.RENTED
            );

        } else {

            throw new BadRequestException(
                    "Loại giao dịch của bất động sản không hợp lệ"
            );
        }


        propertyRepository
                .saveAndFlush(
                        property
                );


        // =================================================
        // 12. ĐÓNG INQUIRY
        // =================================================

        inquiry.setStatus(
                InquiryStatus.CLOSED
        );


        inquiry.setCompletedAt(
                LocalDateTime.now()
        );


        Inquiry savedInquiry =
                inquiryRepository
                        .saveAndFlush(
                                inquiry
                        );


        return toResponse(
                savedInquiry
        );
    }


    // =====================================================
    // HỦY YÊU CẦU
    //
    // NEW:
    //      Agent hiện tại có thể nhận luôn và hủy.
    //
    // CONTACTED / APPOINTMENT:
    //      chỉ Agent đang phụ trách được hủy.
    //
    // CLOSED:
    //      không được hủy.
    // =====================================================

    @Transactional
    public InquiryResponse cancel(

            Long id,

            Authentication authentication

    ) {

        User currentAgent =
                resolveCurrentAgent(
                        authentication
                );


        Inquiry inquiry =
                inquiryRepository
                        .findByIdForUpdate(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new ResourceNotFoundException(
                                                "Không tìm thấy yêu cầu tư vấn có id = "
                                                        + id
                                        )
                        );


        // =================================================
        // ĐÃ HỦY
        // =================================================

        if (
                inquiry.getStatus()
                        == InquiryStatus.CANCELLED
        ) {

            return toResponse(
                    inquiry
            );
        }


        // =================================================
        // ĐÃ HOÀN TẤT
        // =================================================

        if (
                inquiry.getStatus()
                        == InquiryStatus.CLOSED
        ) {

            throw new BadRequestException(
                    "Yêu cầu đã hoàn tất nên không thể hủy"
            );
        }


        // =================================================
        // CHƯA CÓ AGENT
        //
        // Agent đang thao tác sẽ trở thành Agent xử lý
        // trước khi đánh dấu CANCELLED.
        // =================================================

        if (
                inquiry.getAssignedAgent()
                        == null
        ) {

            inquiry.setAssignedAgent(
                    currentAgent
            );


            inquiry.setClaimedAt(
                    LocalDateTime.now()
            );

        } else {

            ensureOwner(
                    inquiry,
                    currentAgent
            );
        }


        inquiry.setStatus(
                InquiryStatus.CANCELLED
        );


        inquiry.setCompletedAt(
                LocalDateTime.now()
        );


        Inquiry saved =
                inquiryRepository
                        .saveAndFlush(
                                inquiry
                        );


        return toResponse(
                saved
        );
    }


    // =====================================================
    // KIỂM TRA AGENT SỞ HỮU INQUIRY
    // =====================================================

    private void ensureOwner(

            Inquiry inquiry,

            User currentAgent

    ) {

        if (
                inquiry.getAssignedAgent()
                        == null
        ) {

            throw new BadRequestException(
                    "Yêu cầu tư vấn chưa được Agent tiếp nhận"
            );
        }


        if (
                !inquiry
                        .getAssignedAgent()
                        .getId()
                        .equals(
                                currentAgent.getId()
                        )
        ) {

            throw new BadRequestException(
                    "Yêu cầu này đang được Agent "
                            + inquiry
                                    .getAssignedAgent()
                                    .getFullName()
                            + " phụ trách"
            );
        }
    }


    // =====================================================
    // LẤY AGENT ĐANG ĐĂNG NHẬP
    //
    // Dùng cùng cơ chế với AgentConsignmentService:
    //
    // Authentication.getName()
    //              ↓
    // email
    //              ↓
    // users
    // =====================================================

    private User resolveCurrentAgent(
            Authentication authentication
    ) {

        if (
                authentication == null
                        ||
                !authentication.isAuthenticated()
        ) {

            throw new BadRequestException(
                    "Không xác định được tài khoản Agent đang đăng nhập"
            );
        }


        String username =
                authentication.getName();


        if (
                username == null
                        ||
                username.isBlank()
        ) {

            throw new BadRequestException(
                    "Không xác định được tài khoản Agent"
            );
        }


        User user =
                userRepository
                        .findByEmailIgnoreCase(
                                username.trim()
                        )
                        .orElseThrow(
                                () ->
                                        new BadRequestException(
                                                "Không tìm thấy Agent đang đăng nhập với email: "
                                                        + username
                                        )
                        );


        if (
                user.getRole()
                        != Role.AGENT
        ) {

            throw new BadRequestException(
                    "Tài khoản hiện tại không phải Agent"
            );
        }


        if (
                user.getStatus()
                        != UserStatus.ACTIVE
        ) {

            throw new BadRequestException(
                    "Tài khoản Agent đang bị khóa"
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
        // PROPERTY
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
        // AGENT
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

                inquiry.getId(),

                propertyId,

                propertyCode,

                propertyTitle,

                propertySlug,

                propertyAddress,

                transactionType,

                propertyPrice,

                propertyCurrency,

                propertyStatus,

                userId,

                inquiry.getFullName(),

                inquiry.getPhone(),

                inquiry.getEmail(),

                inquiry.getMessage(),

                inquiry.getStatus(),

                assignedAgentId,

                assignedAgentName,

                inquiry.getClaimedAt(),

                inquiry.getCompletedAt(),

                inquiry.getCreatedAt(),

                inquiry.getUpdatedAt()
        );
    }
}