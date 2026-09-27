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

import com.gdbds.backend.entity.Consignment;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.repository.UserRepository;


@Service
public class ConsignmentMailService {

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

    public ConsignmentMailService(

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
    // GỬI MAIL CHO TẤT CẢ AGENT ACTIVE
    // =====================================================

    public void notifyAllAgents(
            Consignment consignment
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
                    "[CONSIGNMENT MAIL] Chưa cấu hình BREVO_API_KEY."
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
                    "[CONSIGNMENT MAIL] Chưa cấu hình BREVO_SENDER_EMAIL."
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
                    "[CONSIGNMENT MAIL] Chưa có Agent ACTIVE."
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
                        consignment
                );


                successCount++;


                System.out.println(
                        "[CONSIGNMENT MAIL] Đã gửi ký gửi #"
                                + consignment.getId()
                                + " tới "
                                + receiver
                                + " qua Brevo API."
                );


            } catch (Exception exception) {

                failedCount++;


                System.err.println(
                        "[CONSIGNMENT MAIL] Không gửi được tới "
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
                "[CONSIGNMENT MAIL] Hồ sơ #"
                        + consignment.getId()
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

            Consignment consignment

    ) {

        String subject =
                "[GDBDS] Có hồ sơ ký gửi bất động sản mới #"
                        + consignment.getId();


        String content =
                buildBody(
                        agent,
                        consignment
                );


        sendViaBrevo(
                receiver,
                safe(
                        agent.getFullName(),
                        "Agent"
                ),
                subject,
                content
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
                                safe(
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
    // MAIL BODY
    // =====================================================

    private String buildBody(

            User agent,

            Consignment consignment

    ) {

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
                normalizeFrontendBaseUrl()
                        + "/agent/consignments";


        return """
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
                value
                        == TransactionType.SALE
        ) {

            return "Bán";
        }


        if (
                value
                        == TransactionType.RENT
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