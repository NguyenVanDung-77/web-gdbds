package com.gdbds.backend.service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.gdbds.backend.entity.Inquiry;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.repository.UserRepository;


@Service
public class InquiryMailService {

    // =====================================================
    // MAIL
    // =====================================================

    private final JavaMailSender
            mailSender;


    // =====================================================
    // REPOSITORY
    // =====================================================

    private final UserRepository
            userRepository;


    // =====================================================
    // CONFIG
    // =====================================================

    private final String
            senderEmail;

    private final String
            frontendBaseUrl;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public InquiryMailService(

            JavaMailSender mailSender,

            UserRepository userRepository,

            @Value("${spring.mail.username:}")
            String senderEmail,

            @Value("${app.frontend-base-url:http://localhost:5173}")
            String frontendBaseUrl

    ) {

        this.mailSender =
                mailSender;

        this.userRepository =
                userRepository;

        this.senderEmail =
                senderEmail;

        this.frontendBaseUrl =
                frontendBaseUrl;
    }


    // =====================================================
    // THÔNG BÁO CHO TẤT CẢ AGENT ACTIVE
    //
    // USER gửi yêu cầu tư vấn
    //          ↓
    // Inquiry được lưu database
    //          ↓
    // Gmail gửi tới tất cả Agent ACTIVE
    // =====================================================

    public void notifyAllAgents(
            Inquiry inquiry
    ) {

        // =================================================
        // 1. KIỂM TRA MAIL SYSTEM
        // =================================================

        if (
                senderEmail == null
                        ||
                senderEmail.isBlank()
        ) {

            System.out.println(
                    "[INQUIRY MAIL] Chưa cấu hình MAIL_USERNAME."
            );

            return;
        }


        // =================================================
        // 2. LẤY TẤT CẢ AGENT ACTIVE
        // =================================================

        List<User> agents =
                userRepository
                        .findAllByRoleAndStatusOrderByCreatedAtDesc(
                                Role.AGENT,
                                UserStatus.ACTIVE
                        );


        if (
                agents.isEmpty()
        ) {

            System.out.println(
                    "[INQUIRY MAIL] Chưa có Agent ACTIVE."
            );

            return;
        }


        int successCount =
                0;

        int failedCount =
                0;


        // =================================================
        // 3. GỬI RIÊNG CHO TỪNG AGENT
        // =================================================

        for (
                User agent
                : agents
        ) {

            String receiver =
                    normalizeEmail(
                            agent.getEmail()
                    );


            if (
                    receiver == null
            ) {

                continue;
            }


            try {

                sendToAgent(
                        agent,
                        receiver,
                        inquiry
                );


                successCount++;


                System.out.println(
                        "[INQUIRY MAIL] Đã gửi yêu cầu tư vấn #"
                                + inquiry.getId()
                                + " tới "
                                + receiver
                );


            } catch (
                    Exception exception
            ) {

                failedCount++;


                System.err.println(
                        "[INQUIRY MAIL] Không gửi được tới "
                                + receiver
                                + ": "
                                + exception.getMessage()
                );
            }
        }


        // =================================================
        // 4. LOG KẾT QUẢ
        // =================================================

        System.out.println(
                "[INQUIRY MAIL] Inquiry #"
                        + inquiry.getId()
                        + " | Thành công: "
                        + successCount
                        + " | Thất bại: "
                        + failedCount
        );
    }


    // =====================================================
    // GỬI CHO 1 AGENT
    // =====================================================

    private void sendToAgent(

            User agent,

            String receiver,

            Inquiry inquiry

    ) {

        Property property =
                inquiry.getProperty();


        SimpleMailMessage message =
                new SimpleMailMessage();


        message.setFrom(
                senderEmail
        );


        message.setTo(
                receiver
        );


        message.setSubject(
                buildSubject(
                        inquiry,
                        property
                )
        );


        message.setText(
                buildBody(
                        agent,
                        inquiry,
                        property
                )
        );


        mailSender.send(
                message
        );
    }


    // =====================================================
    // SUBJECT
    // =====================================================

    private String buildSubject(

            Inquiry inquiry,

            Property property

    ) {

        String propertyCode =
                property != null
                        && property.getCode() != null
                        && !property.getCode().isBlank()

                        ? property.getCode()

                        : "BĐS";


        return "[GDBDS] Yêu cầu tư vấn mới #"
                + inquiry.getId()
                + " - "
                + propertyCode;
    }


    // =====================================================
    // MAIL BODY
    // =====================================================

    private String buildBody(

            User agent,

            Inquiry inquiry,

            Property property

    ) {

        StringBuilder body =
                new StringBuilder();


        // =================================================
        // HEADER
        // =================================================

        body.append(
                "Xin chào "
        );

        body.append(
                safeText(
                        agent.getFullName(),
                        "Agent"
                )
        );

        body.append(
                ",\n\n"
        );


        body.append(
                "Hệ thống GDBDS vừa nhận được một yêu cầu tư vấn bất động sản mới.\n"
        );


        body.append(
                "Vui lòng truy cập giao diện Agent để xem và tiếp nhận yêu cầu.\n\n"
        );


        // =================================================
        // INQUIRY
        // =================================================

        body.append(
                "========================================\n"
        );

        body.append(
                "THÔNG TIN YÊU CẦU TƯ VẤN\n"
        );

        body.append(
                "========================================\n"
        );


        body.append(
                "Mã yêu cầu: #"
        );

        body.append(
                inquiry.getId()
        );

        body.append(
                "\n"
        );


        body.append(
                "Trạng thái: Chờ tiếp nhận\n"
        );


        // =================================================
        // CUSTOMER
        // =================================================

        body.append(
                "\n"
        );

        body.append(
                "THÔNG TIN KHÁCH HÀNG\n"
        );

        body.append(
                "----------------------------------------\n"
        );


        body.append(
                "Họ tên: "
        );

        body.append(
                safeText(
                        inquiry.getFullName(),
                        "Không có"
                )
        );

        body.append(
                "\n"
        );


        body.append(
                "Số điện thoại: "
        );

        body.append(
                safeText(
                        inquiry.getPhone(),
                        "Không có"
                )
        );

        body.append(
                "\n"
        );


        body.append(
                "Email: "
        );

        body.append(
                safeText(
                        inquiry.getEmail(),
                        "Không có"
                )
        );

        body.append(
                "\n"
        );


        body.append(
                "Lời nhắn: "
        );

        body.append(
                safeText(
                        inquiry.getMessage(),
                        "Khách hàng không để lại lời nhắn"
                )
        );

        body.append(
                "\n"
        );


        // =================================================
        // PROPERTY
        // =================================================

        body.append(
                "\n"
        );

        body.append(
                "THÔNG TIN BẤT ĐỘNG SẢN\n"
        );

        body.append(
                "----------------------------------------\n"
        );


        if (
                property == null
        ) {

            body.append(
                    "Không xác định được bất động sản.\n"
            );

        } else {

            body.append(
                    "Mã BĐS: "
            );

            body.append(
                    safeText(
                            property.getCode(),
                            "Không có"
                    )
            );

            body.append(
                    "\n"
            );


            body.append(
                    "Tiêu đề: "
            );

            body.append(
                    safeText(
                            property.getTitle(),
                            "Không có"
                    )
            );

            body.append(
                    "\n"
            );


            body.append(
                    "Nhu cầu: "
            );

            body.append(
                    translateTransactionType(
                            property.getTransactionType()
                    )
            );

            body.append(
                    "\n"
            );


            body.append(
                    "Giá: "
            );

            body.append(
                    formatPrice(
                            property.getPrice(),
                            property.getCurrency()
                    )
            );

            body.append(
                    "\n"
            );


            body.append(
                    "Địa chỉ: "
            );

            body.append(
                    safeText(
                            property.getAddress(),
                            "Đang cập nhật"
                    )
            );

            body.append(
                    "\n"
            );


            body.append(
                    "Trạng thái BĐS: "
            );

            body.append(
                    property.getStatus() != null
                            ? property
                                    .getStatus()
                                    .name()
                            : "Không xác định"
            );

            body.append(
                    "\n"
            );
        }


        // =================================================
        // AGENT LINK
        // =================================================

        body.append(
                "\n"
        );

        body.append(
                "========================================\n"
        );

        body.append(
                "XỬ LÝ YÊU CẦU\n"
        );

        body.append(
                "========================================\n"
        );


        body.append(
                "Truy cập:\n"
        );

        body.append(
                normalizeFrontendBaseUrl()
        );

        body.append(
                "/agent/inquiries"
        );

        body.append(
                "\n\n"
        );


        body.append(
                "Agent nào tiếp nhận trước sẽ trở thành người phụ trách yêu cầu này.\n"
        );


        body.append(
                "Các Agent khác vẫn có thể xem trạng thái và biết Agent nào đang xử lý.\n\n"
        );


        body.append(
                "Email này được gửi tự động từ hệ thống GDBDS."
        );


        return body.toString();
    }


    // =====================================================
    // TRANSACTION TYPE
    // =====================================================

    private String translateTransactionType(
            TransactionType transactionType
    ) {

        if (
                transactionType == null
        ) {

            return "Không xác định";
        }


        if (
                transactionType
                        == TransactionType.SALE
        ) {

            return "Bán";
        }


        if (
                transactionType
                        == TransactionType.RENT
        ) {

            return "Cho thuê";
        }


        return transactionType.name();
    }


    // =====================================================
    // PRICE
    // =====================================================

    private String formatPrice(

            BigDecimal price,

            String currency

    ) {

        if (
                price == null
        ) {

            return "Liên hệ";
        }


        NumberFormat formatter =
                NumberFormat
                        .getNumberInstance(
                                new Locale(
                                        "vi",
                                        "VN"
                                )
                        );


        String formatted =
                formatter.format(
                        price
                );


        String normalizedCurrency =
                safeText(
                        currency,
                        "VND"
                );


        return formatted
                + " "
                + normalizedCurrency;
    }


    // =====================================================
    // EMAIL HELPER
    // =====================================================

    private String normalizeEmail(
            String email
    ) {

        if (
                email == null
        ) {

            return null;
        }


        String normalized =
                email.trim();


        if (
                normalized.isEmpty()
        ) {

            return null;
        }


        return normalized;
    }


    // =====================================================
    // FRONTEND URL
    // =====================================================

    private String normalizeFrontendBaseUrl() {

        if (
                frontendBaseUrl == null
                        ||
                frontendBaseUrl.isBlank()
        ) {

            return "http://localhost:5173";
        }


        String url =
                frontendBaseUrl.trim();


        while (
                url.endsWith("/")
        ) {

            url =
                    url.substring(
                            0,
                            url.length() - 1
                    );
        }


        return url;
    }


    // =====================================================
    // TEXT HELPER
    // =====================================================

    private String safeText(

            String value,

            String fallback

    ) {

        if (
                value == null
                        ||
                value.isBlank()
        ) {

            return fallback;
        }


        return value.trim();
    }
}