
package com.gdbds.backend.enums;

public enum PropertyOccupancyStatus {

    // Đang để trống
    VACANT,

    // Hợp đồng dài hạn (giữ để tương thích dữ liệu cũ)
    LONG_TERM_CONTRACT,

    // Đang kinh doanh (giữ để tương thích dữ liệu cũ)
    BUSINESS,

    // Đang ở
    OCCUPIED,

    // Đang cho thuê
    RENTED
}
