package com.ride_together.web.rest;

import com.ride_together.dto.request.EmailRequest;
import com.ride_together.dto.request.OTPValidateRequest;
import com.ride_together.dto.request.UserRequest;
import com.ride_together.service.OTPService;
import com.ride_together.service.UserService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.concurrent.ExecutionException;

@RestController
@RequestMapping("/otp")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class OTPResource {
    OTPService otpService;
    UserService userService;

    @PostMapping("/validate")
    public ResponseEntity<Boolean> validateOTP(
            @RequestBody OTPValidateRequest request
    ) throws ExecutionException {
        Boolean valid = otpService.validateOTP(request);
        return ResponseEntity.status(HttpStatus.OK).body(valid);
    }


}
