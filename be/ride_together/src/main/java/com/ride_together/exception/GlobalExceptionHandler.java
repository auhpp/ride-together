package com.ride_together.exception;


import com.ride_together.dto.response.ApiResponse;
import org.springframework.context.support.DefaultMessageSourceResolvable;
import org.springframework.http.HttpStatus;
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

    @ExceptionHandler(value = MethodArgumentNotValidException.class)
    ResponseEntity<ApiResponse<Void>> handlingMethodArgumentNotValidException(
            MethodArgumentNotValidException exception) {
        ApiResponse<Void> response = new ApiResponse<>();

        response.setCode(HttpStatus.BAD_REQUEST.value());
        if (exception.getErrorCount() == 1) {
            response.setMessage(exception.getBindingResult().getAllErrors().getFirst().getDefaultMessage());
        } else {
            response.setMessage(exception.getBindingResult().getAllErrors().stream().map(
                    DefaultMessageSourceResolvable::getDefaultMessage
            ));
        }
        response.setError(HttpStatus.BAD_REQUEST.name());
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(response)
                ;
    }


}