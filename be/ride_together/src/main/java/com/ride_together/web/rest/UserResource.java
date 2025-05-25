package com.ride_together.web.rest;

import com.ride_together.dto.request.UserRequest;
import com.ride_together.dto.response.UserResponse;
import com.ride_together.service.UserService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
public class UserResource {
    UserService userService;

    @PostMapping("/register")
    public ResponseEntity<UserResponse> createUser(@RequestBody UserRequest userRequest) {
        UserResponse response = userService.create(userRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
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
