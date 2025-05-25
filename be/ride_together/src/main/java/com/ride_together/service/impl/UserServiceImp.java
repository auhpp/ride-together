package com.ride_together.service.impl;

import com.ride_together.dto.request.UserRequest;
import com.ride_together.dto.response.UserResponse;
import com.ride_together.entity.Role;
import com.ride_together.entity.Users;
import com.ride_together.enums.Status;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.RoleRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.UserService;
import com.ride_together.util.SecurityUtil;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;

@Service
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
public class UserServiceImp implements UserService {

    UserRepository userRepository;
    PasswordEncoder passwordEncoder;
    RoleRepository roleRepository;

    @Override
    @Transactional
    public UserResponse create(UserRequest userRequest) {
        Users user = Users.builder()
                .email(userRequest.getEmail())
                .password(passwordEncoder.encode(userRequest.getPassword()))
                .createdAt(ZonedDateTime.now())
                .status(Status.ACTIVE)
                .build();
        userRepository.save(user);
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .build();
    }

    @Override
    public List<UserResponse> getAllUser() {
        return userRepository.findAll().stream().map(
                it -> UserResponse.builder()
                        .id(it.getId())
                        .email(it.getEmail())
                        .build()
        ).toList();
    }

    @Override
    @Transactional
    public void updateUserRefreshToken(String email, String refreshToken) {
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        user.setRefreshToken(refreshToken);
        userRepository.save(user);
    }

    @Override
    public UserResponse getUserByRefreshTokenAndEmail(String refreshToken, String email) {
        Users user = userRepository.findByRefreshTokenAndEmail(refreshToken, email).orElseThrow(
                () -> new AppException(ErrorCode.REFRESH_TOKEN_NOT_VALID)
        );
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .build();
    }

    @Override
    public UserResponse changeUserRole(Long id) {
        Role role = roleRepository.findById(id).orElseThrow(
                () -> new AppException(ErrorCode.ROLE_NOT_EXISTED)
        );
        String email = SecurityUtil.getCurrentUserLogin();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        user.setRole(role);
        userRepository.save(user);
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .build();
    }
}
