
package com.gdbds.backend.security;

import java.util.HashMap;
import java.util.Map;

final class FixedWindowLimiter {

    private record Counter(
            long start,
            int count,
            long window
    ) {}

    private final Map<String, Counter> counters =
            new HashMap<>();

    private final int capacity;

    private long lastSweep;

    FixedWindowLimiter(int capacity) {
        this.capacity = capacity;
    }

    synchronized boolean allow(
            String key,
            int limit,
            long window,
            long now
    ) {

        // Dọn dữ liệu đã hết hạn để tránh đầy RAM
        if (now - lastSweep >= 1_000_000_000L) {

            counters.entrySet().removeIf(
                    entry ->
                            now - entry.getValue().start()
                                    >= entry.getValue().window()
            );

            lastSweep = now;
        }

        Counter counter = counters.get(key);

        // Tạo bộ đếm mới hoặc bắt đầu khoảng thời gian mới
        if (
                counter == null
                || now - counter.start() >= window
        ) {

            if (
                    counter == null
                    && counters.size() >= capacity
            ) {
                return false;
            }

            counters.put(
                    key,
                    new Counter(now, 1, window)
            );

            return true;
        }

        // Từ chối khi vượt giới hạn
        if (counter.count() >= limit) {
            return false;
        }

        counters.put(
                key,
                new Counter(
                        counter.start(),
                        counter.count() + 1,
                        window
                )
        );

        return true;
    }
}
