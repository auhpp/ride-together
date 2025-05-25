package com.ride_together.service;

import com.ride_together.dto.request.UserRequest;
import com.ride_together.dto.response.UserResponse;

import java.util.List;

public interface UserService {
    UserResponse create(UserRequest userRequest);
    List<UserResponse> getAllUser();
    void updateUserRefreshToken(String email, String refreshToken);
    UserResponse getUserByRefreshTokenAndEmail(String refreshToken, String email);
    UserResponse changeUserRole(Long id);
}
