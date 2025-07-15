package com.ride_together.web.rest;

import com.ride_together.dto.request.*;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.UserResponse;
import com.ride_together.service.UserService;
import io.minio.errors.*;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.concurrent.ExecutionException;

@RestController
@RequestMapping("/users")
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
public class UserResource {
    UserService userService;

    @PostMapping("/register")
    public ResponseEntity<UserResponse> createAccount(@Valid @RequestBody AccountRequest userRequest)
            throws ExecutionException {
        UserResponse response = userService.createAccount(userRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping
    public ResponseEntity<UserResponse> createUser(@RequestBody UserRequest userRequest) {
        UserResponse response = userService.createUser(userRequest);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/otp")
    public ResponseEntity<Boolean> sendOTPByEmail(@Valid @RequestBody EmailRequest emailRequest) {
        boolean res = userService.sendOtpByEmail(emailRequest);
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }

    @GetMapping
    public ResponseEntity<PageResponse<UserResponse>> getUsers(
            UserSearchRequest userSearchRequest,
            @RequestParam(value = "page", defaultValue = "1") int page,
            @RequestParam(value = "size", defaultValue = "10") int size
    ) {
        PageResponse<UserResponse> userResponses = userService.getUsers(userSearchRequest, page, size);
        return ResponseEntity.status(HttpStatus.OK).body(userResponses);
    }

    @PostMapping("/{userId}/role/{id}")
    public ResponseEntity<UserResponse> changeUserRole(@PathVariable("userId") Long userId, @PathVariable("id") Long id) {
        UserResponse response = userService.changeUserRole(id, userId);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/forget_password")
    public ResponseEntity<UserResponse> forgetPassword(@RequestBody PasswordRequest request)
            throws ExecutionException {
        UserResponse res = userService.forgetPassword(request);
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }

    @PostMapping("/avatar")
    public ResponseEntity<UserResponse> uploadAvatar(@RequestParam("file") MultipartFile file)
            throws IOException, ServerException, InsufficientDataException, ErrorResponseException,
            NoSuchAlgorithmException, InvalidKeyException, InvalidResponseException, XmlParserException,
            InternalException {
        UserResponse res = userService.uploadAvatar(file);
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }

    @GetMapping("/my_info")
    public ResponseEntity<UserResponse> getMyInfo() {
        UserResponse response = userService.getMyInfo();
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> findById(@PathVariable("id") Long id) {
        UserResponse response = userService.findById(id);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PostMapping("/reset_password")
    public ResponseEntity<UserResponse> resetPassword(@RequestBody PasswordRequest request) {
        UserResponse res = userService.resetPassword(request);
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }
}
