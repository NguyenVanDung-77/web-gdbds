
package com.gdbds.backend.controller;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

import java.time.LocalDate;
import java.time.ZoneOffset;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import java.util.concurrent.Semaphore;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.http.ResponseEntity;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.web.client.RestClient;

import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/articles")
public class NewsController {

    private static final String API_URL =
            "https://newsdata.io/api/1/latest";

    private static final int MAX_RESPONSE_BYTES =
            2 * 1024 * 1024;

    private static final long CACHE_TTL =
            5 * 60 * 1000L;

    private static final int CACHE_LIMIT = 64;

    private static final Map<String, String> FILTERS =
            Map.of(

                    "all",
                    "\"bất động sản\" OR \"nhà đất\" "
                    + "OR \"chung cư\" OR \"căn hộ\"",

                    "market",
                    "\"bất động sản\" OR \"giá nhà\" OR \"giá đất\"",

                    "apartment",
                    "\"chung cư\" OR \"căn hộ\" OR \"nhà ở xã hội\"",

                    "land",
                    "\"nhà đất\" OR \"đất nền\" OR \"nhà phố\"",

                    "planning",
                    "\"quy hoạch đất\" OR \"luật đất đai\" OR \"sổ hồng\"",

                    "project",
                    "\"dự án bất động sản\" OR \"khu đô thị\""
            );

    private static final List<String> ALLOWED_FIELDS =
            List.of(

                    "article_id",

                    "title",

                    "description",

                    "content",

                    "link",

                    "image_url",

                    "pubDate",

                    "source_id",

                    "source_name"
            );

    private final String apiKey;

    private final int dailyLimit;

    private final RestClient restClient;

    private final ObjectMapper objectMapper =
            new ObjectMapper();

    private final Semaphore concurrencyLimit =
            new Semaphore(2);

    private record CacheEntry(

            Map<String, Object> data,

            long expiresAt

    ) {}

    private final Map<String, CacheEntry> cache =
            new LinkedHashMap<>(16, 0.75f, true);

    private LocalDate quotaDate =
            LocalDate.now(ZoneOffset.UTC);

    private int requestsToday = 0;

    private long minuteStarted = System.currentTimeMillis();

    private int requestsThisMinute = 0;

    // =====================================================
    // CONSTRUCTOR
    // =====================================================

    public NewsController(

            @Value("${app.news.api-key:}")
            String apiKey,

            @Value("${app.news.daily-limit:50}")
            int dailyLimit

    ) {

        this.apiKey = apiKey.trim();

        this.dailyLimit = Math.max(1, dailyLimit);

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(3000);

        factory.setReadTimeout(5000);

        this.restClient =
                RestClient.builder()

                        .requestFactory(factory)

                        .build();
    }

    // =====================================================
    // GET NEWS
    // =====================================================

    @GetMapping("/news")
    public ResponseEntity<Map<String, Object>> getNews(

            @RequestParam(defaultValue = "all")
            String filter,

            @RequestParam(defaultValue = "")
            String search,

            @RequestParam(defaultValue = "")
            String page

    ) {

        if (

                !FILTERS.containsKey(filter)

                || search.length() > 30

                || page.length() > 512

                || !page.matches("[A-Za-z0-9_+=/\\-]*")
        ) {

            return error(
                    400,
                    "Tham số tìm kiếm không hợp lệ"
            );
        }

        String safeSearch = sanitizeSearch(search);

        String query = safeSearch.isBlank()

                ? FILTERS.get(filter)

                : "\"" + safeSearch
                    + "\" AND (\"bất động sản\" OR \"nhà đất\")";

        String cacheKey = query + "|" + page;

        Map<String, Object> cached =
                getCached(cacheKey);

        if (cached != null) {

            return ResponseEntity.ok(cached);
        }

        if (apiKey.isBlank()) {

            return error(
                    503,
                    "Dịch vụ tin tức chưa được cấu hình"
            );
        }

        if (!concurrencyLimit.tryAcquire()) {

            return error(
                    503,
                    "Dịch vụ tin tức đang bận"
            );
        }

        try {

            cached = getCached(cacheKey);

            if (cached != null) {

                return ResponseEntity.ok(cached);
            }

            if (!reserveQuota()) {

                return error(
                        429,
                        "Đã đạt giới hạn tải tin tức. "
                        + "Vui lòng thử lại sau."
                );
            }

            // URL được tạo từ endpoint cố định.
            // Không nhận địa chỉ dịch vụ từ người dùng.

            String url = API_URL

                    + "?apikey=" + encode(apiKey)

                    + "&qInTitle=" + encode(query)

                    + "&country=VI"

                    + "&language=vi"

                    + "&size=10"

                    + "&removeduplicate=1";

            if (!page.isBlank()) {

                url += "&page=" + encode(page);
            }

            Map<?, ?> upstream =
                    restClient.get()

                            .uri(URI.create(url))

                            .accept(MediaType.APPLICATION_JSON)

                            .exchange((request, response) -> {

                                if (
                                        !response.getStatusCode()
                                                .is2xxSuccessful()
                                ) {

                                    throw new IllegalStateException(
                                            "News provider unavailable"
                                    );
                                }

                                byte[] bytes =
                                        response.getBody()
                                                .readNBytes(
                                                        MAX_RESPONSE_BYTES + 1
                                                );

                                if (
                                        bytes.length
                                                > MAX_RESPONSE_BYTES
                                ) {

                                    throw new IllegalStateException(
                                            "News response too large"
                                    );
                                }

                                return objectMapper.readValue(
                                        bytes,
                                        Map.class
                                );
                            });

            if (

                    upstream == null

                    || !"success".equals(upstream.get("status"))

                    || !(upstream.get("results")
                            instanceof List<?> results)
            ) {

                return error(
                        502,
                        "Không thể tải dữ liệu tin tức"
                );
            }

            List<Map<String, Object>> articles =
                    new ArrayList<>();

            for (Object item : results) {

                if (articles.size() >= 10) {
                    break;
                }

                if (item instanceof Map<?, ?> article) {

                    Map<String, Object> safeArticle =
                            new LinkedHashMap<>();

                    for (String field : ALLOWED_FIELDS) {

                        Object value = article.get(field);

                        if (value instanceof String text) {

                            int limit =
                                    field.equals("content")
                                    || field.equals("description")
                                            ? 4000
                                            : 2048;

                            if (text.length() <= limit) {

                                safeArticle.put(field, text);

                            } else if (

                                    !field.equals("link")

                                    && !field.equals("image_url")
                            ) {

                                safeArticle.put(
                                        field,
                                        text.substring(0, limit)
                                );
                            }
                        }
                    }

                    articles.add(safeArticle);
                }
            }

            Map<String, Object> result =
                    new LinkedHashMap<>();

            result.put("status", "success");

            result.put("results", articles);

            Object nextPage =
                    upstream.get("nextPage");

            if (

                    nextPage instanceof String cursor

                    && cursor.length() <= 512

                    && cursor.matches("[A-Za-z0-9_+=/\\-]+")
            ) {

                result.put("nextPage", cursor);

            } else {

                result.put("nextPage", null);
            }

            saveCache(cacheKey, result);

            return ResponseEntity.ok(result);

        } catch (Exception exception) {

            // Không trả lỗi gốc hoặc URL chứa API Key.

            return error(
                    502,
                    "Không thể kết nối dịch vụ tin tức"
            );

        } finally {

            concurrencyLimit.release();
        }
    }

    // =====================================================
    // CACHE
    // =====================================================

    private synchronized Map<String, Object> getCached(
            String key
    ) {

        CacheEntry entry = cache.get(key);

        if (entry == null) {
            return null;
        }

        if (
                entry.expiresAt()
                        <= System.currentTimeMillis()
        ) {

            cache.remove(key);

            return null;
        }

        return entry.data();
    }

    private synchronized void saveCache(

            String key,

            Map<String, Object> data

    ) {

        cache.put(

                key,

                new CacheEntry(

                        data,

                        System.currentTimeMillis()
                                + CACHE_TTL
                )
        );

        while (cache.size() > CACHE_LIMIT) {

            String oldest =
                    cache.keySet()
                            .iterator()
                            .next();

            cache.remove(oldest);
        }
    }

    // =====================================================
    // UPSTREAM RATE LIMIT
    // =====================================================

    private synchronized boolean reserveQuota() {

        LocalDate today =
                LocalDate.now(ZoneOffset.UTC);

        if (!today.equals(quotaDate)) {

            quotaDate = today;

            requestsToday = 0;
        }

        long now = System.currentTimeMillis();

        if (now - minuteStarted >= 60_000L) {

            minuteStarted = now;

            requestsThisMinute = 0;
        }

        if (

                requestsToday >= dailyLimit

                || requestsThisMinute >= 6
        ) {

            return false;
        }

        requestsToday++;

        requestsThisMinute++;

        return true;
    }

    // =====================================================
    // SAFE SEARCH
    // =====================================================

    private String sanitizeSearch(String value) {

        String result = value

                .replaceAll("[\\p{Cntrl}\"'()]", " ")

                .replaceAll("(?i)\\b(AND|OR|NOT)\\b", " ")

                .replaceAll("\\s+", " ")

                .trim()

                .toLowerCase(Locale.ROOT);

        return result.length() > 30

                ? result.substring(0, 30)

                : result;
    }

    private String encode(String value) {

        return URLEncoder.encode(

                value,

                StandardCharsets.UTF_8
        );
    }

    private ResponseEntity<Map<String, Object>> error(

            int status,

            String message

    ) {

        return ResponseEntity

                .status(status)

                .body(
                        Map.of(

                                "status", "error",

                                "message", message
                        )
                );
    }
}
