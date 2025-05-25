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
    FORBIDDEN(1002, "Forbidden", HttpStatus.FORBIDDEN),

    ;

    private final int code;
    private final String message;
    private final HttpStatusCode status;

    ErrorCode(int code, String message, HttpStatusCode status) {
        this.code = code;
        this.message = message;
        this.status = status;
    }
}