
package com.gdbds.backend.security;

import com.gdbds.backend.exception.BadRequestException;

import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.MemoryCacheImageInputStream;
import javax.imageio.stream.MemoryCacheImageOutputStream;

import java.awt.Graphics2D;
import java.awt.image.BufferedImage;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.IOException;

import java.util.Iterator;
import java.util.Locale;
import java.util.concurrent.Semaphore;

public final class ImageUploadGuard {

    private static final int MAX_FILE_SIZE =
            10 * 1024 * 1024;

    private static final int MAX_WIDTH = 8000;

    private static final int MAX_HEIGHT = 8000;

    private static final long MAX_PIXELS =
            16_000_000L;

    // Giới hạn số ảnh được giải mã đồng thời
    // để giảm nguy cơ làm cạn RAM máy chủ.

    private static final Semaphore PROCESSING_LIMIT =
            new Semaphore(2);

    private ImageUploadGuard() {
    }

    public record SafeImage(

            byte[] bytes,

            String extension,

            String contentType

    ) {
    }

    // =====================================================
    // VALIDATE AND SANITIZE
    // =====================================================

    public static SafeImage sanitize(
            MultipartFile file
    ) {

        if (file == null || file.isEmpty()) {

            throw new BadRequestException(
                    "File ảnh không được rỗng"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {

            throw new BadRequestException(
                    "Mỗi ảnh không được vượt quá 10MB"
            );
        }

        if (!PROCESSING_LIMIT.tryAcquire()) {

            throw new BadRequestException(
                    "Hệ thống đang xử lý nhiều ảnh. "
                    + "Vui lòng thử lại sau."
            );
        }

        try {

            return sanitizeInternal(file);

        } finally {

            PROCESSING_LIMIT.release();
        }
    }

    // =====================================================
    // READ REAL IMAGE CONTENT
    // =====================================================

    private static SafeImage sanitizeInternal(
            MultipartFile file
    ) {

        try {

            byte[] bytes;

            try (InputStream input =
                         file.getInputStream()) {

                bytes = input.readNBytes(
                        MAX_FILE_SIZE + 1
                );
            }

            if (
                    bytes.length == 0
                    || bytes.length > MAX_FILE_SIZE
            ) {

                throw new BadRequestException(
                        "Dung lượng ảnh không hợp lệ"
                );
            }

            String actualType =
                    detectContentType(bytes);

            if (actualType == null) {

                throw new BadRequestException(
                        "File không phải ảnh JPG, PNG hoặc WEBP hợp lệ"
                );
            }

            String declaredType =
                    file.getContentType();

            if (
                    declaredType == null
                    || !actualType.equalsIgnoreCase(
                            declaredType
                    )
            ) {

                throw new BadRequestException(
                        "Định dạng thực tế của ảnh không hợp lệ"
                );
            }

            // Giải mã ảnh thực tế.

            try (
                    MemoryCacheImageInputStream input =
                            new MemoryCacheImageInputStream(
                                    new ByteArrayInputStream(bytes)
                            )
            ) {

                Iterator<ImageReader> readers =
                        ImageIO.getImageReaders(input);

                if (!readers.hasNext()) {

                    throw new BadRequestException(
                            "Không thể đọc nội dung ảnh"
                    );
                }

                ImageReader reader =
                        readers.next();

                try {

                    reader.setInput(
                            input,
                            false,
                            true
                    );

                    String format =
                            reader.getFormatName()
                                    .toLowerCase(Locale.ROOT);

                    if (!matchesFormat(actualType, format)) {

                        throw new BadRequestException(
                                "Nội dung ảnh không đúng định dạng"
                        );
                    }

                    // Kiểm tra kích thước trước khi giải mã.

                    int width = reader.getWidth(0);

                    int height = reader.getHeight(0);

                    validateDimensions(width, height);

                    // Không nhận ảnh động nhiều khung hình.

                    if (reader.getNumImages(true) > 1) {

                        throw new BadRequestException(
                                "Không hỗ trợ ảnh động"
                        );
                    }

                    BufferedImage original =
                            reader.read(0);

                    if (original == null) {

                        throw new BadRequestException(
                                "Ảnh bị lỗi hoặc không hợp lệ"
                        );
                    }

                    try {

                        validateDimensions(
                                original.getWidth(),
                                original.getHeight()
                        );

                        return rebuildImage(
                                original,
                                actualType
                        );

                    } finally {

                        original.flush();
                    }

                } finally {

                    reader.dispose();
                }
            }

        } catch (BadRequestException exception) {

            throw exception;

        } catch (IOException | RuntimeException exception) {

            throw new BadRequestException(
                    "Không thể xử lý ảnh. "
                    + "File có thể bị lỗi hoặc không hợp lệ."
            );
        }
    }

    // =====================================================
    // REBUILD IMAGE
    // =====================================================

    private static SafeImage rebuildImage(

            BufferedImage original,

            String actualType

    ) throws IOException {

        boolean usePng =

                "image/png".equals(actualType)

                || original.getColorModel()
                        .hasAlpha();

        String extension =
                usePng ? "png" : "jpg";

        String contentType =
                usePng ? "image/png" : "image/jpeg";

        int imageType =

                usePng

                        ? BufferedImage.TYPE_INT_ARGB

                        : BufferedImage.TYPE_INT_RGB;

        // Tạo ảnh hoàn toàn mới, không sao chép metadata.

        BufferedImage cleanImage =
                new BufferedImage(

                        original.getWidth(),

                        original.getHeight(),

                        imageType
                );

        try {

            Graphics2D graphics =
                    cleanImage.createGraphics();

            try {

                graphics.drawImage(
                        original,
                        0,
                        0,
                        null
                );

            } finally {

                graphics.dispose();
            }

            ByteArrayOutputStream output =
                    new ByteArrayOutputStream();

            try (
                    MemoryCacheImageOutputStream imageOutput =
                            new MemoryCacheImageOutputStream(output)
            ) {

                boolean success =
                        ImageIO.write(
                                cleanImage,
                                extension,
                                imageOutput
                        );

                if (!success) {

                    throw new BadRequestException(
                            "Không thể tạo ảnh an toàn"
                    );
                }
            }

            byte[] safeBytes =
                    output.toByteArray();

            if (
                    safeBytes.length == 0
                    || safeBytes.length > MAX_FILE_SIZE
            ) {

                throw new BadRequestException(
                        "Ảnh sau khi xử lý vượt quá 10MB. "
                        + "Vui lòng sử dụng ảnh nhỏ hơn."
                );
            }

            return new SafeImage(

                    safeBytes,

                    extension,

                    contentType
            );

        } finally {

            cleanImage.flush();
        }
    }

    // =====================================================
    // IMAGE DIMENSIONS
    // =====================================================

    private static void validateDimensions(
            int width,
            int height
    ) {

        if (
                width <= 0

                || height <= 0

                || width > MAX_WIDTH

                || height > MAX_HEIGHT

                || (long) width * height > MAX_PIXELS
        ) {

            throw new BadRequestException(
                    "Kích thước ảnh quá lớn. "
                    + "Ảnh không được vượt quá 16 megapixel."
            );
        }
    }

    // =====================================================
    // MAGIC BYTES
    // =====================================================

    private static String detectContentType(
            byte[] bytes
    ) {

        if (
                bytes == null
                || bytes.length < 12
        ) {

            return null;
        }

        // JPEG

        if (
                unsigned(bytes[0]) == 0xFF
                && unsigned(bytes[1]) == 0xD8
                && unsigned(bytes[2]) == 0xFF
        ) {

            return "image/jpeg";
        }

        // PNG

        if (
                unsigned(bytes[0]) == 0x89

                && bytes[1] == 0x50

                && bytes[2] == 0x4E

                && bytes[3] == 0x47

                && bytes[4] == 0x0D

                && bytes[5] == 0x0A

                && bytes[6] == 0x1A

                && bytes[7] == 0x0A
        ) {

            return "image/png";
        }

        // WEBP

        if (
                bytes[0] == 'R'

                && bytes[1] == 'I'

                && bytes[2] == 'F'

                && bytes[3] == 'F'

                && bytes[8] == 'W'

                && bytes[9] == 'E'

                && bytes[10] == 'B'

                && bytes[11] == 'P'
        ) {

            return "image/webp";
        }

        return null;
    }

    private static int unsigned(byte value) {

        return value & 0xFF;
    }

    private static boolean matchesFormat(

            String contentType,

            String format

    ) {

        return switch (contentType) {

            case "image/jpeg" ->
                    format.equals("jpeg")
                    || format.equals("jpg");

            case "image/png" ->
                    format.equals("png");

            case "image/webp" ->
                    format.equals("webp");

            default -> false;
        };
    }
}
