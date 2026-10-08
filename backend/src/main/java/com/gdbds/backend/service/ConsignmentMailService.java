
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
import com.gdbds.backend.entity.PropertyType;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.repository.UserRepository;

@Service
public class ConsignmentMailService {

    private static final String BREVO_SEND_EMAIL_URL =
            "https://api.brevo.com/v3/smtp/email";

    private final UserRepository userRepository;
    private final HttpClient httpClient;

    private final String brevoApiKey;
    private final String senderEmail;
    private final String senderName;
    private final String frontendBaseUrl;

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
        this.userRepository = userRepository;
        this.brevoApiKey = brevoApiKey;
        this.senderEmail = senderEmail;
        this.senderName = senderName;
        this.frontendBaseUrl = frontendBaseUrl;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    // ==============================================
    // GUI EMAIL DEN TAT CA AGENT DANG ACTIVE
    // ==============================================

    public void notifyAllAgents(Consignment consignment) {

        if (consignment == null) {
            System.err.println(
                    "[CONSIGNMENT MAIL] Ho so ky gui khong hop le."
            );
            return;
        }

        if (brevoApiKey == null || brevoApiKey.isBlank()) {
            System.err.println(
                    "[CONSIGNMENT MAIL] Chưa cấu hình BREVO_API_KEY."
            );
            return;
        }

        if (senderEmail == null || senderEmail.isBlank()) {
            System.err.println(
                    "[CONSIGNMENT MAIL] Chưa cấu hình BREVO_SENDER_EMAIL."
            );
            return;
        }

        // Lấy tất cả Agent ACTIVE, không giới hạn Agent phụ trách.
        List<User> agents = userRepository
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

        int successCount = 0;
        int failedCount = 0;
        int skippedCount = 0;

        // Gửi riêng từng Agent để tránh lộ email của nhau.
        for (User agent : agents) {

            String receiver = normalizeEmail(agent.getEmail());

            if (receiver == null) {
                skippedCount++;
                System.err.println(
                        "[CONSIGNMENT MAIL] Agent #"
                                + agent.getId()
                                + " chưa có email hợp lệ."
                );
                continue;
            }

            try {
                sendToAgent(agent, receiver, consignment);
                successCount++;

                System.out.println(
                        "[CONSIGNMENT MAIL] Brevo đã tiếp nhận email "
                                + "cho hồ sơ #"
                                + consignment.getId()
                                + " đến "
                                + receiver
                );

            } catch (Exception exception) {

                failedCount++;

                System.err.println(
                        "[CONSIGNMENT MAIL] Lỗi gửi hồ sơ #"
                                + consignment.getId()
                                + " đến "
                                + receiver
                                + ": "
                                + exception.getMessage()
                );

                // Tiếp tục với Agent tiếp theo.
            }
        }

        System.out.println(
                "[CONSIGNMENT MAIL] Hồ sơ #"
                        + consignment.getId()
                        + " | Brevo chấp nhận: "
                        + successCount
                        + " | Lỗi: "
                        + failedCount
                        + " | Bỏ qua: "
                        + skippedCount
        );
    }

    // ==============================================
    // TAO EMAIL RIENG CHO TUNG AGENT
    // ==============================================

    private void sendToAgent(
            User agent,
            String receiver,
            Consignment consignment
    ) {

        String subject =
                "[GDBDS] Có yêu cầu ký gửi bất động sản mới #"
                        + consignment.getId();

        String content = buildBody(agent, consignment);

        sendViaBrevo(
                receiver,
                safe(agent.getFullName(), "Agent"),
                subject,
                content
        );
    }

    // ==============================================
    // NOI DUNG EMAIL GOM 6 THONG TIN USER NHAP
    // ==============================================

    private String buildBody(
            User agent,
            Consignment consignment
    ) {

        String agentName = safe(
                agent.getFullName(),
                "Agent"
        );

        String customerName = safe(
                consignment.getFullName(),
                "Chưa cung cấp"
        );

        String customerPhone = safe(
                consignment.getPhone(),
                "Chưa cung cấp"
        );

        String transaction = translateTransaction(
                consignment.getTransactionType()
        );

        PropertyType propertyType = consignment.getPropertyType();

        String propertyTypeName = propertyType == null
                ? "Bất động sản"
                : safe(propertyType.getName(), "Bất động sản");

        String displayType =
                transaction + " " + propertyTypeName;

        String expectedPrice = formatPrice(
                consignment.getExpectedPrice()
        );

        String address = safe(
                consignment.getAddress(),
                "Chưa cung cấp"
        );

        String description = safe(
                consignment.getDescription(),
                "Khách hàng không nhập mô tả thêm."
        );

        String agentLink =
                normalizeFrontendBaseUrl()
                        + "/agent/consignments";

        return """
                Xin chào %s,

                Hệ thống GDBDS vừa nhận được một yêu cầu
                ký gửi bất động sản mới từ khách hàng.

                ========================================
                      THÔNG TIN KÝ GỬI MỚI
                ========================================

                Mã hồ sơ: #%s

                1. HỌ VÀ TÊN
                %s

                2. SỐ ĐIỆN THOẠI
                %s

                3. LOẠI BẤT ĐỘNG SẢN
                %s

                4. GIÁ MONG MUỐN
                %s

                5. ĐỊA CHỈ BẤT ĐỘNG SẢN
                %s

                6. MÔ TẢ THÊM
                %s

                ========================================
                      TRẠNG THÁI HỒ SƠ
                ========================================

                CHỜ TIẾP NHẬN

                Hồ sơ đã được ghi nhận vào hệ thống GDBDS.

                Tất cả Agent đang hoạt động đều có thể
                xem hồ sơ trên hệ thống quản lý.

                Vui lòng truy cập đường dẫn sau
                để xem và tiếp nhận hồ sơ:

                %s

                ----------------------------------------

                Đây là email thông báo tự động từ GDBDS.
                Vui lòng truy cập hệ thống để xử lý hồ sơ.

                Trân trọng,
                Đội ngũ GDBDS
                """
                .formatted(
                        agentName,
                        consignment.getId(),
                        customerName,
                        customerPhone,
                        displayType,
                        expectedPrice,
                        address,
                        description,
                        agentLink
                );
    }

    // ==============================================
    // GUI EMAIL QUA BREVO HTTP API
    // ==============================================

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
                                safe(senderName, "GDBDS")
                        )
                        + ","
                        + "\"email\":"
                        + jsonString(senderEmail.trim())
                        + "},"

                        + "\"to\":[{"
                        + "\"email\":"
                        + jsonString(receiverEmail)
                        + ","
                        + "\"name\":"
                        + jsonString(receiverName)
                        + "}],"

                        + "\"subject\":"
                        + jsonString(subject)
                        + ","

                        + "\"textContent\":"
                        + jsonString(body)
                        + "}";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BREVO_SEND_EMAIL_URL))
                .timeout(Duration.ofSeconds(30))
                .header("accept", "application/json")
                .header("content-type", "application/json")
                .header("api-key", brevoApiKey.trim())
                .POST(
                        HttpRequest.BodyPublishers.ofString(
                                payload,
                                StandardCharsets.UTF_8
                        )
                )
                .build();

        HttpResponse<String> response;

        try {

            response = httpClient.send(
                    request,
                    HttpResponse.BodyHandlers.ofString(
                            StandardCharsets.UTF_8
                    )
            );

        } catch (InterruptedException exception) {

            Thread.currentThread().interrupt();

            throw new IllegalStateException(
                    "Luồng gửi email bị gián đoạn.",
                    exception
            );

        } catch (Exception exception) {

            throw new IllegalStateException(
                    "Không thể kết nối Brevo API: "
                            + exception.getMessage(),
                    exception
            );
        }

        int statusCode = response.statusCode();

        if (statusCode < 200 || statusCode >= 300) {

            String responseBody = response.body();

            if (responseBody == null) {
                responseBody = "";
            }

            if (responseBody.length() > 500) {
                responseBody = responseBody.substring(0, 500);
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

    // ==============================================
    // HIEN THI LOAI GIAO DICH
    // ==============================================

    private String translateTransaction(
            TransactionType value
    ) {

        if (value == TransactionType.SALE) {
            return "Bán";
        }

        if (value == TransactionType.RENT) {
            return "Cho thuê";
        }

        return "Ký gửi";
    }

    // ==============================================
    // DINH DANG GIA TIEN
    // ==============================================

    private String formatPrice(
            BigDecimal value
    ) {

        if (value == null) {
            return "Chưa cung cấp";
        }

        NumberFormat formatter =
                NumberFormat.getNumberInstance(
                        Locale.forLanguageTag("vi-VN")
                );

        formatter.setMaximumFractionDigits(2);

        return formatter.format(value) + " VNĐ";
    }

    // ==============================================
    // CHUAN HOA EMAIL NGUOI NHAN
    // ==============================================

    private String normalizeEmail(String email) {

        if (email == null || email.isBlank()) {
            return null;
        }

        String normalized = email.trim()
                .toLowerCase(Locale.ROOT);

        return normalized.isBlank() ? null : normalized;
    }

    // ==============================================
    // CHUAN HOA DIA CHI FRONTEND
    // ==============================================

    private String normalizeFrontendBaseUrl() {

        if (
                frontendBaseUrl == null
                        || frontendBaseUrl.isBlank()
        ) {
            return "http://localhost:5173";
        }

        String url = frontendBaseUrl.trim();

        while (url.endsWith("/")) {
            url = url.substring(0, url.length() - 1);
        }

        return url;
    }

    // ==============================================
    // CHUYEN STRING THANH JSON AN TOAN
    // ==============================================

    private String jsonString(String value) {

        if (value == null) {
            return "\"\"";
        }

        StringBuilder result = new StringBuilder();
        result.append('"');

        for (int i = 0; i < value.length(); i++) {

            char character = value.charAt(i);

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
                        result.append(character);
                    }
                    break;
            }
        }

        result.append('"');
        return result.toString();
    }

    // ==============================================
    // CHUAN HOA THONG TIN HIEN THI
    // ==============================================

    private String safe(
            String value,
            String fallback
    ) {

        if (value == null || value.isBlank()) {
            return fallback;
        }

        return value.trim();
    }
}
