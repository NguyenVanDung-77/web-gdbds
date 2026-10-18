
package com.gdbds.backend.service;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.time.Duration;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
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

    private static final Logger log =
            LoggerFactory.getLogger(ConsignmentMailService.class);

    private static final String BREVO_SEND_EMAIL_URL =
            "https://api.brevo.com/v3/smtp/email";

    private final UserRepository userRepository;
    private final HttpClient httpClient;
    private final JavaMailSender mailSender;

    private final String smtpUsername;
    private final boolean smtpPasswordConfigured;

    private final String brevoApiKey;
    private final String senderEmail;
    private final String senderName;
    private final String frontendBaseUrl;

    private enum MailTransport {
        BREVO,
        SMTP,
        NONE
    }

    public ConsignmentMailService(
            UserRepository userRepository,

            ObjectProvider<JavaMailSender> mailSenderProvider,

            @Value("${spring.mail.username:}")
            String smtpUsername,

            @Value("${spring.mail.password:}")
            String smtpPassword,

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
        this.mailSender = mailSenderProvider.getIfAvailable();

        this.smtpUsername =
                smtpUsername == null ? "" : smtpUsername.trim();

        this.smtpPasswordConfigured =
                smtpPassword != null && !smtpPassword.isBlank();

        this.brevoApiKey =
                brevoApiKey == null ? "" : brevoApiKey.trim();

        this.senderEmail =
                senderEmail == null ? "" : senderEmail.trim();

        this.senderName = senderName;
        this.frontendBaseUrl = frontendBaseUrl;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    // =====================================================
    // GUI THONG BAO KY GUI DEN TAT CA AGENT ACTIVE
    // =====================================================

    public void notifyAllAgents(Consignment consignment) {

        if (consignment == null || consignment.getId() == null) {
            log.warn(
                    "[CONSIGNMENT MAIL] Ho so ky gui khong hop le. Bo qua gui email."
            );
            return;
        }

        MailTransport selectedTransport = determineTransport();

        if (selectedTransport == MailTransport.NONE) {
            log.error(
                    "[CONSIGNMENT MAIL] Ho so #{} - Khong co cau hinh gui thu. "
                            + "Can BREVO_API_KEY + BREVO_SENDER_EMAIL "
                            + "hoac spring.mail.username + spring.mail.password.",
                    consignment.getId()
            );
            return;
        }

        List<User> agents = userRepository
                .findAllByRoleAndStatusOrderByCreatedAtDesc(
                        Role.AGENT,
                        UserStatus.ACTIVE
                );

        if (agents == null || agents.isEmpty()) {
            log.warn(
                    "[CONSIGNMENT MAIL] Ho so #{} - Khong co Agent ACTIVE.",
                    consignment.getId()
            );
            return;
        }

        log.info(
                "[CONSIGNMENT MAIL] Ho so #{} - {} Agent ACTIVE, phuong thuc uu tien {}.",
                consignment.getId(),
                agents.size(),
                selectedTransport
        );

        int successCount = 0;
        int failedCount = 0;
        int skippedCount = 0;

        Set<String> sentAddresses = new HashSet<>();

        // Gui email rieng cho tung Agent.
        for (User agent : agents) {

            if (agent == null) {
                skippedCount++;
                continue;
            }

            String receiver = normalizeEmail(agent.getEmail());

            if (receiver == null) {
                skippedCount++;

                log.warn(
                        "[CONSIGNMENT MAIL] Ho so #{} - Agent ID {} khong co email hop le.",
                        consignment.getId(),
                        agent.getId()
                );

                continue;
            }

            if (!sentAddresses.add(receiver.toLowerCase(Locale.ROOT))) {
                skippedCount++;

                log.warn(
                        "[CONSIGNMENT MAIL] Ho so #{} - Bo qua email trung {}.",
                        consignment.getId(),
                        receiver
                );

                continue;
            }

            try {
                MailTransport actualTransport = sendToAgent(
                        agent,
                        receiver,
                        consignment,
                        selectedTransport
                );

                successCount++;

                log.info(
                        "[CONSIGNMENT MAIL] Ho so #{} - May chu mail da tiep nhan email den {} qua {}.",
                        consignment.getId(),
                        receiver,
                        actualTransport
                );

            } catch (Exception exception) {
                failedCount++;

                log.error(
                        "[CONSIGNMENT MAIL] Ho so #{} - Loi gui email den {}: {}",
                        consignment.getId(),
                        receiver,
                        exception.getMessage(),
                        exception
                );
            }
        }

        log.info(
                "[CONSIGNMENT MAIL] Ho so #{} | Agent ACTIVE: {} | Thanh cong: {} | That bai: {} | Bo qua: {}",
                consignment.getId(),
                agents.size(),
                successCount,
                failedCount,
                skippedCount
        );
    }

    // =====================================================
    // XAC DINH PHUONG THUC GUI
    // =====================================================

    private MailTransport determineTransport() {

        if (!brevoApiKey.isBlank() && !senderEmail.isBlank()) {
            return MailTransport.BREVO;
        }

        if (smtpReady()) {
            return MailTransport.SMTP;
        }

        return MailTransport.NONE;
    }

    private boolean smtpReady() {
        return mailSender != null
                && !smtpUsername.isBlank()
                && smtpPasswordConfigured;
    }

    // =====================================================
    // GUI QUA BREVO HOAC GMAIL SMTP DU PHONG
    // =====================================================

    private MailTransport deliver(
            MailTransport transport,
            Long consignmentId,
            String receiver,
            String receiverName,
            String subject,
            String body
    ) {

        if (transport == MailTransport.SMTP) {
            sendViaSmtp(receiver, subject, body);
            return MailTransport.SMTP;
        }

        if (transport != MailTransport.BREVO) {
            throw new IllegalStateException(
                    "Chua cau hinh dich vu gui email."
            );
        }

        try {
            sendViaBrevo(
                    receiver,
                    receiverName,
                    subject,
                    body
            );

            return MailTransport.BREVO;

        } catch (BrevoRejectedException rejected) {

            // Chi du phong khi Brevo tra ve HTTP 4xx.
            // Khong tu gui lai khi timeout, loi mang
            // hoac HTTP 5xx de han che email trung.

            if (!smtpReady()
                    || rejected.statusCode < 400
                    || rejected.statusCode >= 500) {
                throw rejected;
            }

            log.warn(
                    "[CONSIGNMENT MAIL] Ho so #{} - Brevo tu choi {} voi HTTP {}. Thu SMTP du phong.",
                    consignmentId,
                    receiver,
                    rejected.statusCode
            );

            sendViaSmtp(receiver, subject, body);

            return MailTransport.SMTP;
        }
    }

    // =====================================================
    // GUI EMAIL QUA GMAIL SMTP
    // =====================================================

    private void sendViaSmtp(
            String receiver,
            String subject,
            String body
    ) {

        if (mailSender == null) {
            throw new IllegalStateException(
                    "JavaMailSender chua duoc khoi tao."
            );
        }

        SimpleMailMessage message = new SimpleMailMessage();

        message.setFrom(smtpUsername);
        message.setTo(receiver);
        message.setSubject(subject);
        message.setText(body);

        mailSender.send(message);
    }

    private static final class BrevoRejectedException
            extends IllegalStateException {

        private final int statusCode;

        private BrevoRejectedException(
                int statusCode,
                String message
        ) {
            super(message);
            this.statusCode = statusCode;
        }
    }

    // =====================================================
    // TAO EMAIL RIENG CHO TUNG AGENT
    // =====================================================

    private MailTransport sendToAgent(
            User agent,
            String receiver,
            Consignment consignment,
            MailTransport transport
    ) {

        String subject =
                "[GDBDS] Có yêu cầu ký gửi bất động sản mới #"
                        + consignment.getId();

        String content = buildBody(agent, consignment);

        return deliver(
                transport,
                consignment.getId(),
                receiver,
                safe(agent.getFullName(), "Agent"),
                subject,
                content
        );
    }

    // =====================================================
    // NOI DUNG EMAIL KY GUI - GIU DAY DU 6 THONG TIN
    // =====================================================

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

        String propertyTypeName =
                propertyType == null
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

    // =====================================================
    // GUI EMAIL QUA BREVO HTTP API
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
                        + jsonString(safe(senderName, "GDBDS"))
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

            throw new BrevoRejectedException(
                    statusCode,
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
    // HIEN THI LOAI GIAO DICH
    // =====================================================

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

    // =====================================================
    // DINH DANG GIA TIEN
    // =====================================================

    private String formatPrice(BigDecimal value) {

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

    // =====================================================
    // CHUAN HOA DIA CHI EMAIL
    // =====================================================

    private String normalizeEmail(String email) {

        if (email == null || email.isBlank()) {
            return null;
        }

        String normalized = email.trim()
                .toLowerCase(Locale.ROOT);

        if (normalized.isBlank()
                || normalized.contains(" ")
                || !normalized.contains("@")
                || normalized.startsWith("@")
                || normalized.endsWith("@")) {
            return null;
        }

        return normalized;
    }

    // =====================================================
    // CHUAN HOA DIA CHI FRONTEND
    // =====================================================

    private String normalizeFrontendBaseUrl() {

        if (frontendBaseUrl == null
                || frontendBaseUrl.isBlank()) {
            return "http://localhost:5173";
        }

        String url = frontendBaseUrl.trim();

        while (url.endsWith("/")) {
            url = url.substring(0, url.length() - 1);
        }

        return url;
    }

    // =====================================================
    // ESCAPE JSON CHO BREVO
    // =====================================================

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
