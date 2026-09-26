package com.gdbds.backend.service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.gdbds.backend.entity.Consignment;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.repository.UserRepository;


@Service
public class ConsignmentMailService {

    private final JavaMailSender mailSender;

    private final UserRepository userRepository;

    private final String senderEmail;

    private final String frontendBaseUrl;


    public ConsignmentMailService(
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
    // GỬI MAIL CHO TẤT CẢ AGENT ACTIVE
    // =====================================================

    public void notifyAllAgents(
            Consignment consignment
    ) {

        // =================================================
        // 1. KIỂM TRA EMAIL HỆ THỐNG
        // =================================================

        if (
                senderEmail == null
                ||
                senderEmail.isBlank()
        ) {

            System.out.println(
                    "[MAIL] Chưa cấu hình MAIL_USERNAME."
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


        if (agents.isEmpty()) {

            System.out.println(
                    "[MAIL] Chưa có Agent ACTIVE."
            );

            return;
        }


        int successCount = 0;

        int failedCount = 0;


        // =================================================
        // 3. GỬI RIÊNG CHO TỪNG AGENT
        // =================================================

        for (User agent : agents) {

            String receiver =
                    normalizeEmail(
                            agent.getEmail()
                    );


            if (receiver == null) {

                continue;
            }


            try {

                sendToAgent(
                        agent,
                        receiver,
                        consignment
                );


                successCount++;


                System.out.println(
                        "[MAIL] Đã gửi ký gửi #"
                                + consignment.getId()
                                + " tới "
                                + receiver
                );


            } catch (Exception exception) {

                failedCount++;


                System.err.println(
                        "[MAIL] Không gửi được tới "
                                + receiver
                                + ": "
                                + exception.getMessage()
                );
            }
        }


        System.out.println(
                "[MAIL] Hồ sơ #"
                        + consignment.getId()
                        + " | Thành công: "
                        + successCount
                        + " | Lỗi: "
                        + failedCount
        );
    }


    // =====================================================
    // GỬI MAIL CHO 1 AGENT
    // =====================================================

    private void sendToAgent(
            User agent,
            String receiver,
            Consignment consignment
    ) {

        SimpleMailMessage mail =
                new SimpleMailMessage();


        mail.setFrom(
                senderEmail
        );


        mail.setTo(
                receiver
        );


        mail.setSubject(
                "[GDBDS] Có hồ sơ ký gửi bất động sản mới #"
                        + consignment.getId()
        );


        String agentName =
                safe(
                        agent.getFullName(),
                        "Agent"
                );


        String customerName =
                safe(
                        consignment.getFullName(),
                        "Chưa cập nhật"
                );


        String customerPhone =
                safe(
                        consignment.getPhone(),
                        "Chưa cập nhật"
                );


        String customerEmail =
                safe(
                        consignment.getEmail(),
                        "Chưa cập nhật"
                );


        String address =
                safe(
                        consignment.getAddress(),
                        "Chưa cập nhật"
                );


        String transaction =
                translateTransaction(
                        consignment.getTransactionType()
                );


        String price =
                formatPrice(
                        consignment.getExpectedPrice()
                );


        String area =
                formatArea(
                        consignment.getArea()
                );


        String agentLink =
                frontendBaseUrl
                        + "/agent/consignments";


        String content =
                """
                Xin chào %s,

                Hệ thống GDBDS vừa nhận được một hồ sơ ký gửi bất động sản mới.

                ==================================
                THÔNG TIN KHÁCH HÀNG
                ==================================

                Mã hồ sơ:
                #%s

                Họ tên:
                %s

                Số điện thoại:
                %s

                Email:
                %s


                ==================================
                THÔNG TIN BẤT ĐỘNG SẢN
                ==================================

                Nhu cầu:
                %s

                Giá mong muốn:
                %s

                Diện tích:
                %s

                Địa chỉ:
                %s


                ==================================
                TRẠNG THÁI
                ==================================

                CHỜ TIẾP NHẬN


                Vui lòng truy cập:

                %s

                để xem đầy đủ thông tin của hồ sơ ký gửi.

                GDBDS
                """
                        .formatted(
                                agentName,
                                consignment.getId(),
                                customerName,
                                customerPhone,
                                customerEmail,
                                transaction,
                                price,
                                area,
                                address,
                                agentLink
                        );


        mail.setText(
                content
        );


        mailSender.send(
                mail
        );
    }


    // =====================================================
    // SALE / RENT
    // =====================================================

    private String translateTransaction(
            TransactionType value
    ) {

        if (value == null) {

            return "Chưa cập nhật";
        }


        if (
                value == TransactionType.SALE
        ) {

            return "Bán";
        }


        if (
                value == TransactionType.RENT
        ) {

            return "Cho thuê";
        }


        return value.name();
    }


    // =====================================================
    // PRICE
    // =====================================================

    private String formatPrice(
            BigDecimal value
    ) {

        if (value == null) {

            return "Liên hệ";
        }


        NumberFormat formatter =
                NumberFormat.getNumberInstance(
                        new Locale(
                                "vi",
                                "VN"
                        )
                );


        return formatter.format(
                value
        ) + " VND";
    }


    // =====================================================
    // AREA
    // =====================================================

    private String formatArea(
            BigDecimal value
    ) {

        if (value == null) {

            return "Chưa cập nhật";
        }


        return value
                .stripTrailingZeros()
                .toPlainString()
                + " m²";
    }


    // =====================================================
    // EMAIL
    // =====================================================

    private String normalizeEmail(
            String email
    ) {

        if (
                email == null
                ||
                email.isBlank()
        ) {

            return null;
        }


        return email
                .trim()
                .toLowerCase(
                        Locale.ROOT
                );
    }


    // =====================================================
    // TEXT
    // =====================================================

    private String safe(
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