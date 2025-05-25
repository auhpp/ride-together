package com.ride_together.exception;


import com.ride_together.dto.response.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice
public class GlobalExceptionHandler {

//    @ExceptionHandler(value = Exception.class)
//    ResponseEntity<ApiResponse<Void>> handlingRuntimeException(RuntimeException exception) {
//        ApiResponse<Void> response = new ApiResponse<>();
//
//        response.setCode(ErrorCode.UNCATEGORIZED_EXCEPTION.getStatus().value());
//        if (exception.getCause() != null)
//            response.setMessage(ErrorCode.UNCATEGORIZED_EXCEPTION.getMessage() + ": " + exception.getCause().getMessage());
//        response.setError(ErrorCode.UNCATEGORIZED_EXCEPTION.name());
//        return ResponseEntity
//                .status(ErrorCode.UNCATEGORIZED_EXCEPTION.getStatus())
//                .body(response);
//    }

    @ExceptionHandler(value = AppException.class)
    ResponseEntity<ApiResponse<Void>> handlingAppException(AppException exception) {
        ApiResponse<Void> response = new ApiResponse<>();

        response.setCode(exception.getErrorCode().getStatus().value());
        response.setMessage(exception.getErrorCode().getMessage());
        response.setError(exception.getErrorCode().name());

        return ResponseEntity
                .status(exception.getErrorCode().getStatus())
                .body(response);
    }



}