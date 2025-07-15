package com.ride_together.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {
    UNCATEGORIZED_EXCEPTION(9999, "Uncategorized error", HttpStatus.INTERNAL_SERVER_ERROR),
    USER_NOT_EXISTED(1001, "User not existed", HttpStatus.BAD_REQUEST),
    UNAUTHENTICATED(1002, "Unauthenticated", HttpStatus.UNAUTHORIZED),
    REFRESH_TOKEN_NOT_VALID(1003, "Refresh token not valid", HttpStatus.BAD_REQUEST),
    ROLE_NOT_EXISTED(1004, "Role not existed", HttpStatus.BAD_REQUEST),
    FORBIDDEN(1005, "Forbidden", HttpStatus.FORBIDDEN),
    USER_NAME_EXISTED(1006, "Username existed", HttpStatus.BAD_REQUEST),
    EMAIL_INVALID(1007, "Email invalid", HttpStatus.BAD_REQUEST),
    OTP_INVALID(1008, "OTP invalid", HttpStatus.BAD_REQUEST),
    UPLOAD_FILE_FAIL(1009, "Upload file fail", HttpStatus.BAD_REQUEST),
    IMAGE_TYPE_NOT_SUPPORTED(1010, "Image type not supported", HttpStatus.BAD_REQUEST),
    FOLDER_TYPE_NOT_EXISTED(1011, "Folder type not existed", HttpStatus.BAD_REQUEST),
    IMAGE_NOT_EXISTED(1012, "Image not existed", HttpStatus.BAD_REQUEST),
    VEHICLE_NOT_EXISTED(1013, "Vehicle not existed", HttpStatus.BAD_REQUEST),
    PARAMS_NOT_VALID(1014, "Params not valid", HttpStatus.BAD_REQUEST),
    DELETE_FAIL(1015, "Delete fail", HttpStatus.INTERNAL_SERVER_ERROR),
    RIDE_POST_NOT_EXISTED(1016, "Ride post not existed", HttpStatus.BAD_REQUEST),
    BOOKING_NOT_EXISTED(1017, "Booking not existed", HttpStatus.BAD_REQUEST),
    SEAT_NOT_AVAILABLE(1018, "Seat not available", HttpStatus.BAD_REQUEST),
    BOOKING_ALREADY(1019, "Booking already exists for this member and ride", HttpStatus.BAD_REQUEST),
    RIDE_POST_NOT_OPEN(1020, "Ride post not open", HttpStatus.BAD_REQUEST),
    USER_NOT_BOOKING(1021, "User not booking", HttpStatus.BAD_REQUEST),
    MESSAGE_NOT_EXISTED(1022, "Message not existed", HttpStatus.BAD_REQUEST),
    CONVERSATION_NOT_EXISTED(1023, "Conversation not existed", HttpStatus.BAD_REQUEST),
    CREATE_USER_CONVERSATION_FAIL(1024, "Create user conversation fail",
            HttpStatus.INTERNAL_SERVER_ERROR),
    NOTIFICATION_NOT_EXISTED(1025, "Notification not existed", HttpStatus.BAD_REQUEST),
    RIDE_REQUEST_NOT_EXISTED(1026, "Ride request not existed", HttpStatus.BAD_REQUEST),
    ROUTE_SUBSCRIPTION_NOT_EXISTED(1027, "Ride subscription not existed", HttpStatus.BAD_REQUEST),
    WRONG_PASSWORD(1028, "Wrong password", HttpStatus.BAD_REQUEST);


    private final int code;
    private final String message;
    private final HttpStatusCode status;

    ErrorCode(int code, String message, HttpStatusCode status) {
        this.code = code;
        this.message = message;
        this.status = status;
    }
}