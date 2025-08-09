package com.ride_together.enums;

import lombok.Getter;

@Getter
public enum NotificationType {
    REVIEW("đã đánh giá bạn", "/profile"),
    WAIT_BOOKING("đã đặt chuyến của bạn", "/ride_post"),
    CONFIRM_BOOKING("đã xác nhận việc đặt chuyến của bạn", "/booking"),
    CANCEL_BOOKING("đã hủy việc đặt chuyến của bạn", "/booking"),
    UPDATE_RIDE_POST("đã cập nhật lại thông tin chuyến đi của bạn", "/ride_post"),
    CREATE_RIDE_REQUEST("vừa đăng bài tìm chuyến đi phù hợp với chuyến bạn đã đăng ký",
            "/driver/ride_request"),

    ;
    private final String description;
    private final String endpoint;

    NotificationType(String description, String endpoint) {
        this.description = description;
        this.endpoint = endpoint;
    }
}
