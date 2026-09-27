package com.gdbds.backend.service;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.time.Duration;
import java.util.List;
import java.util.Locale;

import org.springframework.beans.factory.annotation.Value;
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
    // BREVO
    // =====================================================

    private static final String BREVO_SEND_EMAIL_URL =
            "https://api.brevo.com/v3/smtp/email";


    // =====================================================
    // REPOSITORY
    // =====================================================

    private final UserRepository userRepository;


    // =====================================================
    // HTTP CLIENT
    // =====================================================

    private final HttpClient httpClient;


    // =====================================================
    // CONFIG
    // =====================================================

    private final String brevoApiKey;

    private final String senderEmail;

    private final String senderName;

    private final String frontendBaseUrl;


    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public InquiryMailService(

            UserRepository userRepository,

            @Value("${BREVO_API_KEY:}")
            String brevoApiKey,

            @Value("${BREVO_SENDER_EMAIL:}")
            String senderEmail,

            @Value("${BREVO_SENDER_NAME:GDBDS}")
            String senderName,

            @Value("${app.frontend-base-url:http://localhost:5173}")
            String frontendBaseUrl

    ) {

        this.userRepository =
                userRepository;

        this.brevoApiKey =
                brevoApiKey;

        this.senderEmail =
                senderEmail;

        this.senderName =
                senderName;

        this.frontendBaseUrl =
                frontendBaseUrl;

        this.httpClient =
                HttpClient
                        .newBuilder()
                        .connectTimeout(
                                Duration.ofSeconds(15)
                        )
                        .build();
    }


    // =====================================================
    // THÔNG BÁO CHO TẤT CẢ AGENT ACTIVE
    // =====================================================

    public void notifyAllAgents(
            Inquiry inquiry
    ) {

        // =================================================
        // 1. KIỂM TRA BREVO API KEY
        // =================================================

        if (
                brevoApiKey == null
                        ||
                brevoApiKey.isBlank()
        ) {

            System.err.println(
                    "[INQUIRY MAIL] Chưa cấu hình BREVO_API_KEY."
            );

            return;
        }


        // =================================================
        // 2. KIỂM TRA SENDER EMAIL
        // =================================================

        if (
                senderEmail == null
                        ||
                senderEmail.isBlank()
        ) {

            System.err.println(
                    "[INQUIRY MAIL] Chưa cấu hình BREVO_SENDER_EMAIL."
            );

            return;
        }


        // =================================================
        // 3. LẤY TẤT CẢ AGENT ACTIVE
        // =================================================

        List<User> agents =
                userRepository
                        .findAllByRoleAndStatusOrderByCreatedAtDesc(
                                Role.AGENT,
                                UserStatus.ACTIVE
                        );


        if (agents.isEmpty()) {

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
        // 4. GỬI RIÊNG CHO TỪNG AGENT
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
                        inquiry
                );


                successCount++;


                System.out.println(
                        "[INQUIRY MAIL] Đã gửi yêu cầu tư vấn #"
                                + inquiry.getId()
                                + " tới "
                                + receiver
                                + " qua Brevo API."
                );


            } catch (Exception exception) {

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
        // 5. LOG KẾT QUẢ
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


        String subject =
                buildSubject(
                        inquiry,
                        property
                );


        String body =
                buildBody(
                        agent,
                        inquiry,
                        property
                );


        sendViaBrevo(
                receiver,
                safeText(
                        agent.getFullName(),
                        "Agent"
                ),
                subject,
                body
        );
    }


    // =====================================================
    // BREVO HTTP API
    // =====================================================

    private void sendViaBrevo(

            String receiverEmail,

            String receiverName,

            String subject,

            String body

    ) {

        String payload =
                "{"
                        + "\"sender\":{"
                        + "\"name\":"
                        + jsonString(
                                safeText(
                                        senderName,
                                        "GDBDS"
                                )
                        )
                        + ","
                        + "\"email\":"
                        + jsonString(
                                senderEmail.trim()
                        )
                        + "},"

                        + "\"to\":[{"
                        + "\"email\":"
                        + jsonString(
                                receiverEmail
                        )
                        + ","
                        + "\"name\":"
                        + jsonString(
                                receiverName
                        )
                        + "}],"

                        + "\"subject\":"
                        + jsonString(
                                subject
                        )
                        + ","

                        + "\"textContent\":"
                        + jsonString(
                                body
                        )

                        + "}";


        HttpRequest request =
                HttpRequest
                        .newBuilder()
                        .uri(
                                URI.create(
                                        BREVO_SEND_EMAIL_URL
                                )
                        )
                        .timeout(
                                Duration.ofSeconds(30)
                        )
                        .header(
                                "accept",
                                "application/json"
                        )
                        .header(
                                "content-type",
                                "application/json"
                        )
                        .header(
                                "api-key",
                                brevoApiKey.trim()
                        )
                        .POST(
                                HttpRequest.BodyPublishers
                                        .ofString(
                                                payload,
                                                StandardCharsets.UTF_8
                                        )
                        )
                        .build();


        HttpResponse<String> response;

        try {

            response =
                    httpClient.send(
                            request,
                            HttpResponse.BodyHandlers.ofString(
                                    StandardCharsets.UTF_8
                            )
                    );

        } catch (InterruptedException exception) {

            Thread.currentThread()
                    .interrupt();

            throw new IllegalStateException(
                    "Luồng gửi email Brevo bị gián đoạn.",
                    exception
            );

        } catch (Exception exception) {

            throw new IllegalStateException(
                    "Không thể kết nối tới Brevo API: "
                            + exception.getMessage(),
                    exception
            );
        }


        int statusCode =
                response.statusCode();


        if (
                statusCode < 200
                        ||
                statusCode >= 300
        ) {

            String responseBody =
                    response.body();


            if (responseBody == null) {

                responseBody =
                        "";
            }


            if (responseBody.length() > 500) {

                responseBody =
                        responseBody.substring(
                                0,
                                500
                        );
            }


            throw new IllegalStateException(
                    "Brevo trả về HTTP "
                            + statusCode
                            + (
                            responseBody.isBlank()
                                    ? ""
                                    : " - " + responseBody
                    )
            );
        }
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
                        &&
                property.getCode() != null
                        &&
                !property.getCode().isBlank()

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


        if (property == null) {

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

        if (transactionType == null) {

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

        if (price == null) {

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

        if (email == null) {

            return null;
        }


        String normalized =
                email.trim();


        if (normalized.isEmpty()) {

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
    // JSON STRING
    // =====================================================

    private String jsonString(
            String value
    ) {

        if (value == null) {

            return "\"\"";
        }


        StringBuilder result =
                new StringBuilder();

        result.append('"');


        for (
                int index = 0;
                index < value.length();
                index++
        ) {

            char character =
                    value.charAt(
                            index
                    );


            switch (character) {

                case '"':
                    result.append("\\\"");
                    break;

                case '\\':
                    result.append("\\\\");
                    break;

                case '\b':
                    result.append("\\b");
                    break;

                case '\f':
                    result.append("\\f");
                    break;

                case '\n':
                    result.append("\\n");
                    break;

                case '\r':
                    result.append("\\r");
                    break;

                case '\t':
                    result.append("\\t");
                    break;

                default:

                    if (character < 32) {

                        result.append(
                                String.format(
                                        "\\u%04x",
                                        (int) character
                                )
                        );

                    } else {

                        result.append(
                                character
                        );
                    }

                    break;
            }
        }


        result.append('"');


        return result.toString();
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