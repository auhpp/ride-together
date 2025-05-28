package com.ride_together.service;

import com.ride_together.dto.request.AccountRequest;
import com.ride_together.dto.request.EmailRequest;
import com.ride_together.dto.request.PasswordRequest;
import com.ride_together.dto.request.UserRequest;
import com.ride_together.dto.response.UserResponse;

import java.util.List;
import java.util.concurrent.ExecutionException;

public interface UserService {
    UserResponse createAccount(AccountRequest userRequest) throws ExecutionException;

    List<UserResponse> getAllUser();

    void updateUserRefreshToken(String email, String refreshToken);

    UserResponse getUserByRefreshTokenAndEmail(String refreshToken, String email);

    UserResponse changeUserRole(Long id);

    boolean sendOtpByEmail(EmailRequest emailRequest);

    UserResponse forgetPassword(PasswordRequest request);

    UserResponse createUser(UserRequest userRequest);
}
