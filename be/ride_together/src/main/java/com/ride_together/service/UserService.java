package com.ride_together.service;

import com.ride_together.dto.request.*;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.UserResponse;
import io.minio.errors.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.concurrent.ExecutionException;

public interface UserService {
    UserResponse createAccount(AccountRequest userRequest) throws ExecutionException;

    PageResponse<UserResponse> getUsers(UserSearchRequest userSearchRequest, int page, int size);

    void updateUserRefreshToken(String email, String refreshToken);

    UserResponse getUserByRefreshTokenAndEmail(String refreshToken, String email);

    UserResponse changeUserRole(Long id, Long userId);

    boolean sendOtpByEmail(EmailRequest emailRequest);

    UserResponse forgetPassword(PasswordRequest request) throws ExecutionException;

    UserResponse createUser(UserRequest userRequest);

    UserResponse uploadAvatar(MultipartFile file) throws IOException, ServerException, InsufficientDataException, ErrorResponseException, NoSuchAlgorithmException, InvalidKeyException, InvalidResponseException, XmlParserException, InternalException;

    UserResponse getMyInfo();

    UserResponse findById(Long id);

    UserResponse resetPassword(PasswordRequest request);

}
