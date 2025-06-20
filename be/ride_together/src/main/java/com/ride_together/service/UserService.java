package com.ride_together.service;

import com.ride_together.dto.request.AccountRequest;
import com.ride_together.dto.request.EmailRequest;
import com.ride_together.dto.request.PasswordRequest;
import com.ride_together.dto.request.UserRequest;
import com.ride_together.dto.response.UserResponse;
import io.minio.errors.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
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

    UserResponse uploadAvatar(MultipartFile file) throws IOException, ServerException, InsufficientDataException, ErrorResponseException, NoSuchAlgorithmException, InvalidKeyException, InvalidResponseException, XmlParserException, InternalException;

    UserResponse getMyInfo();

    UserResponse findById(Long id);


}
