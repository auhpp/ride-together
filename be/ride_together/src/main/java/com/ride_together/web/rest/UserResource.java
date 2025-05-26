package com.ride_together.web.rest;

import com.ride_together.dto.request.UserRequest;
import com.ride_together.dto.response.UserResponse;
import com.ride_together.service.UserService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.ExecutionException;

@RestController
@RequestMapping("/users")
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
public class UserResource {
    UserService userService;

    @PostMapping("/register")
    public ResponseEntity<UserResponse> createUser(@Valid @RequestBody UserRequest userRequest)
            throws ExecutionException {
        UserResponse response = userService.create(userRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/register/otp")
    public ResponseEntity<Boolean> sendOTPForCreateAccount(@Valid @RequestBody UserRequest userRequest) {
        boolean res = userService.sendOtpByEmail(userRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUser() {
        List<UserResponse> userResponses = userService.getAllUser();
        return ResponseEntity.status(HttpStatus.OK).body(userResponses);
    }

    @PostMapping("/role/{id}")
    public ResponseEntity<UserResponse> changeUserRole(@PathVariable("id") Long id) {
        UserResponse response = userService.changeUserRole(id);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

}
