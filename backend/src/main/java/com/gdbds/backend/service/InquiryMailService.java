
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

import com.gdbds.backend.entity.Inquiry;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.User;

import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.enums.UserStatus;

import com.gdbds.backend.repository.UserRepository;

@Service
public class InquiryMailService {

    private static final Logger log =
            LoggerFactory.getLogger(InquiryMailService.class);

    private static final String BREVO_URL =
            "https://api.brevo.com/v3/smtp/email";

    private final UserRepository userRepository;
    private final JavaMailSender mailSender;
    private final HttpClient httpClient;

    private final String brevoApiKey;
    private final String brevoSenderEmail;
    private final String brevoSenderName;

    private final String smtpUsername;
    private final boolean smtpPasswordConfigured;

    private final String frontendBaseUrl;

    private enum MailTransport {
        BREVO,
        SMTP,
        NONE
    }

    public InquiryMailService(
            UserRepository userRepository,

            ObjectProvider<JavaMailSender> mailSenderProvider,

            @Value("${BREVO_API_KEY:}")
            String brevoApiKey,

            @Value("${BREVO_SENDER_EMAIL:}")
            String brevoSenderEmail,

            @Value("${BREVO_SENDER_NAME:VẠN TÍNH LAND}")
            String brevoSenderName,

            @Value("${spring.mail.username:}")
            String smtpUsername,

            @Value("${spring.mail.password:}")
            String smtpPassword,

            @Value("${app.frontend-base-url:http://localhost:5173}")
            String frontendBaseUrl
    ) {
        this.userRepository = userRepository;
        this.mailSender = mailSenderProvider.getIfAvailable();

        this.brevoApiKey = trimOrEmpty(brevoApiKey);
        this.brevoSenderEmail = trimOrEmpty(brevoSenderEmail);
        this.brevoSenderName = safeText(
                brevoSenderName,
                "VẠN TÍNH LAND"
        );

        this.smtpUsername = trimOrEmpty(smtpUsername);
        this.smtpPasswordConfigured = hasText(smtpPassword);

        this.frontendBaseUrl = safeText(
                frontendBaseUrl,
                "http://localhost:5173"
        );

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    // =====================================================
    // GUI THONG BAO TU VAN CHO TAT CA AGENT ACTIVE
    // =====================================================

    public void notifyAllAgents(Inquiry inquiry) {

        if (inquiry == null || inquiry.getId() == null) {
            log.warn(
                    "[INQUIRY MAIL] Inquiry khong hop le. Bo qua gui email."
            );
            return;
        }

        Long inquiryId = inquiry.getId();

        log.info(
                "[INQUIRY MAIL] Bat dau thong bao Inquiry #{}",
                inquiryId
        );

        MailTransport transport = determineTransport();

        if (transport == MailTransport.NONE) {
            log.error(
                    "[INQUIRY MAIL] Inquiry #{} - Khong co cau hinh gui mail. "
                            + "Can BREVO_API_KEY + BREVO_SENDER_EMAIL "
                            + "hoac spring.mail.username + spring.mail.password.",
                    inquiryId
            );
            return;
        }

        log.info(
                "[INQUIRY MAIL] Inquiry #{} - Phuong thuc uu tien: {}",
                inquiryId,
                transport
        );

        List<User> agents = userRepository
                .findAllByRoleAndStatusOrderByCreatedAtDesc(
                        Role.AGENT,
                        UserStatus.ACTIVE
                );

        if (agents == null || agents.isEmpty()) {
            log.warn(
                    "[INQUIRY MAIL] Inquiry #{} - Khong co Agent ACTIVE.",
                    inquiryId
            );
            return;
        }

        log.info(
                "[INQUIRY MAIL] Inquiry #{} - Tim thay {} Agent ACTIVE.",
                inquiryId,
                agents.size()
        );

        int successCount = 0;
        int failedCount = 0;
        int skippedCount = 0;

        Set<String> sentAddresses = new HashSet<>();

        for (User agent : agents) {

            if (agent == null) {
                skippedCount++;
                continue;
            }

            String receiver = normalizeEmail(agent.getEmail());

            if (receiver == null) {
                skippedCount++;

                log.warn(
                        "[INQUIRY MAIL] Inquiry #{} - Agent ID {} khong co email hop le.",
                        inquiryId,
                        agent.getId()
                );

                continue;
            }

            String normalizedKey =
                    receiver.toLowerCase(Locale.ROOT);

            if (!sentAddresses.add(normalizedKey)) {
                skippedCount++;

                log.warn(
                        "[INQUIRY MAIL] Inquiry #{} - Bo qua email trung: {}",
                        inquiryId,
                        receiver
                );

                continue;
            }

            try {
                String receiverName = safeText(
                        agent.getFullName(),
                        "Chuyên viên VẠN TÍNH LAND"
                );

                String subject = buildSubject(inquiry);
                String body = buildBody(agent, inquiry);

                MailTransport actualTransport = deliver(
                        transport,
                        inquiryId,
                        receiver,
                        receiverName,
                        subject,
                        body
                );

                successCount++;

                log.info(
                        "[INQUIRY MAIL] Inquiry #{} - May chu mail da tiep nhan email den {} qua {}.",
                        inquiryId,
                        receiver,
                        actualTransport
                );

            } catch (Exception exception) {
                failedCount++;

                log.error(
                        "[INQUIRY MAIL] Inquiry #{} - Loi gui email den {}: {}",
                        inquiryId,
                        receiver,
                        exception.getMessage(),
                        exception
                );
            }
        }

        log.info(
                "[INQUIRY MAIL] Inquiry #{} | Agent ACTIVE: {} | Thanh cong: {} | That bai: {} | Bo qua: {}",
                inquiryId,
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

        if (hasText(brevoApiKey)
                && hasText(brevoSenderEmail)) {
            return MailTransport.BREVO;
        }

        if (smtpReady()) {
            return MailTransport.SMTP;
        }

        return MailTransport.NONE;
    }

    private boolean smtpReady() {
        return mailSender != null
                && hasText(smtpUsername)
                && smtpPasswordConfigured;
    }

    // =====================================================
    // BREVO UU TIEN, SMTP DU PHONG
    //
    // Chi fallback khi Brevo tra ve HTTP 4xx.
    // Khong fallback khi timeout, loi mang hoac HTTP 5xx
    // vi Brevo co the da nhan email, tranh gui trung.
    // =====================================================

    private MailTransport deliver(
            MailTransport transport,
            Long inquiryId,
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

            if (!smtpReady()
                    || rejected.statusCode < 400
                    || rejected.statusCode >= 500) {
                throw rejected;
            }

            log.warn(
                    "[INQUIRY MAIL] Inquiry #{} - Brevo tu choi {} voi HTTP {}. Thu SMTP du phong.",
                    inquiryId,
                    receiver,
                    rejected.statusCode
            );

            sendViaSmtp(receiver, subject, body);

            return MailTransport.SMTP;
        }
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
    // GUI EMAIL QUA GMAIL / SMTP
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

    // =====================================================
    // GUI EMAIL QUA BREVO HTTP API
    // =====================================================

    private void sendViaBrevo(
            String receiver,
            String receiverName,
            String subject,
            String body
    ) {

        String payload =
                "{"
                        + "\"sender\":{"
                        + "\"name\":" + jsonString(brevoSenderName)
                        + ","
                        + "\"email\":" + jsonString(brevoSenderEmail)
                        + "},"
                        + "\"to\":[{"
                        + "\"email\":" + jsonString(receiver)
                        + ","
                        + "\"name\":" + jsonString(receiverName)
                        + "}],"
                        + "\"subject\":" + jsonString(subject)
                        + ","
                        + "\"textContent\":" + jsonString(body)
                        + "}";

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BREVO_URL))
                .timeout(Duration.ofSeconds(30))
                .header("accept", "application/json")
                .header("content-type", "application/json")
                .header("api-key", brevoApiKey)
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
                    "Qua trinh gui Brevo bi gian doan.",
                    exception
            );

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Khong ket noi duoc Brevo API: "
                            + exception.getMessage(),
                    exception
            );
        }

        int statusCode = response.statusCode();

        if (statusCode < 200 || statusCode >= 300) {

            String errorBody =
                    response.body() == null
                            ? ""
                            : response.body();

            if (errorBody.length() > 300) {
                errorBody = errorBody.substring(0, 300);
            }

            throw new BrevoRejectedException(
                    statusCode,
                    "Brevo HTTP " + statusCode + " - " + errorBody
            );
        }
    }

    // =====================================================
    // TIEU DE EMAIL TU VAN
    // =====================================================

    private String buildSubject(Inquiry inquiry) {

        Property property = inquiry.getProperty();

        String propertyCode =
                property == null
                        ? "BDS"
                        : safeText(property.getCode(), "BDS");

        return "[VAN TINH LAND] Yeu cau tu van moi #"
                + inquiry.getId()
                + " - "
                + propertyCode;
    }

    // =====================================================
    // NOI DUNG EMAIL TU VAN
    // =====================================================

    private String buildBody(
            User agent,
            Inquiry inquiry
    ) {

        Property property = inquiry.getProperty();

        StringBuilder body = new StringBuilder();

        body.append("Xin chào ")
                .append(
                        safeText(
                                agent.getFullName(),
                                "Chuyên viên"
                        )
                )
                .append(",\n\n");

        body.append(
                "Hệ thống VẠN TÍNH LAND vừa nhận được một yêu cầu tư vấn bất động sản mới.\n"
        );

        body.append(
                "Vui lòng đăng nhập vào hệ thống Agent để xem và xử lý yêu cầu.\n\n"
        );

        body.append(
                "========================================\n"
        );

        body.append(
                "THÔNG TIN YÊU CẦU TƯ VẤN\n"
        );

        body.append(
                "========================================\n"
        );

        body.append("Mã yêu cầu: #")
                .append(inquiry.getId())
                .append("\n");

        body.append("Trạng thái: Chờ tiếp nhận\n\n");

        body.append("THÔNG TIN KHÁCH HÀNG\n");
        body.append("----------------------------------------\n");

        body.append("Họ và tên: ")
                .append(
                        safeText(
                                inquiry.getFullName(),
                                "Không có"
                        )
                )
                .append("\n");

        body.append("Số điện thoại: ")
                .append(
                        safeText(
                                inquiry.getPhone(),
                                "Không có"
                        )
                )
                .append("\n");

        body.append("Email: ")
                .append(
                        safeText(
                                inquiry.getEmail(),
                                "Không có"
                        )
                )
                .append("\n");

        body.append("Lời nhắn: ")
                .append(
                        safeText(
                                inquiry.getMessage(),
                                "Khách hàng không để lại lời nhắn."
                        )
                )
                .append("\n\n");

        body.append("THÔNG TIN BẤT ĐỘNG SẢN\n");
        body.append("----------------------------------------\n");

        if (property == null) {

            body.append(
                    "Không xác định được bất động sản.\n"
            );

        } else {

            body.append("Mã BĐS: ")
                    .append(
                            safeText(
                                    property.getCode(),
                                    "Không có"
                            )
                    )
                    .append("\n");

            body.append("Tiêu đề: ")
                    .append(
                            safeText(
                                    property.getTitle(),
                                    "Không có"
                            )
                    )
                    .append("\n");

            body.append("Nhu cầu: ")
                    .append(
                            translateTransactionType(
                                    property.getTransactionType()
                            )
                    )
                    .append("\n");

            body.append("Giá: ")
                    .append(
                            formatPrice(
                                    property.getPrice(),
                                    property.getCurrency()
                            )
                    )
                    .append("\n");

            body.append("Địa chỉ: ")
                    .append(
                            safeText(
                                    property.getAddress(),
                                    "Đang cập nhật"
                            )
                    )
                    .append("\n");

            body.append("Trạng thái BĐS: ")
                    .append(
                            property.getStatus() == null
                                    ? "Không xác định"
                                    : property.getStatus().name()
                    )
                    .append("\n");
        }

        body.append("\n");
        body.append("========================================\n");
        body.append("XỬ LÝ YÊU CẦU\n");
        body.append("========================================\n");

        body.append("Truy cập:\n")
                .append(normalizeFrontendBaseUrl())
                .append("/agent/inquiries")
                .append("\n\n");

        body.append(
                "Agent tiếp nhận trước sẽ trở thành người phụ trách yêu cầu này.\n"
        );

        body.append(
                "Các Agent khác vẫn có thể theo dõi trạng thái yêu cầu trên hệ thống.\n\n"
        );

        body.append(
                "Email được gửi tự động từ VẠN TÍNH LAND."
        );

        return body.toString();
    }

    // =====================================================
    // DINH DANG THONG TIN
    // =====================================================

    private String translateTransactionType(
            TransactionType transactionType
    ) {

        if (transactionType == null) {
            return "Không xác định";
        }

        if (transactionType == TransactionType.SALE) {
            return "Bán";
        }

        if (transactionType == TransactionType.RENT) {
            return "Cho thuê";
        }

        return transactionType.name();
    }

    private String formatPrice(
            BigDecimal price,
            String currency
    ) {

        if (price == null) {
            return "Liên hệ";
        }

        NumberFormat formatter =
                NumberFormat.getNumberInstance(
                        Locale.forLanguageTag("vi-VN")
                );

        return formatter.format(price)
                + " "
                + safeText(currency, "VND");
    }

    private String normalizeFrontendBaseUrl() {

        String url = safeText(
                frontendBaseUrl,
                "http://localhost:5173"
        );

        while (url.endsWith("/")) {
            url = url.substring(0, url.length() - 1);
        }

        return url;
    }

    private String normalizeEmail(String email) {

        if (!hasText(email)) {
            return null;
        }

        String result = email.trim();

        if (result.contains(" ")
                || !result.contains("@")
                || result.startsWith("@")
                || result.endsWith("@")) {
            return null;
        }

        return result;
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

        for (int index = 0; index < value.length(); index++) {

            char character = value.charAt(index);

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

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String trimOrEmpty(String value) {
        return value == null ? "" : value.trim();
    }

    private String safeText(
            String value,
            String fallback
    ) {
        if (!hasText(value)) {
            return fallback;
        }

        return value.trim();
    }
}
