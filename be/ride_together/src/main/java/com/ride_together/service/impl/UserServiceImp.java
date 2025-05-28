package com.ride_together.service.impl;

import com.ride_together.dto.request.EmailRequest;
import com.ride_together.dto.request.OTPValidateRequest;
import com.ride_together.dto.request.PasswordRequest;
import com.ride_together.dto.request.UserRequest;
import com.ride_together.dto.response.UserResponse;
import com.ride_together.entity.Role;
import com.ride_together.entity.Users;
import com.ride_together.enums.EmailType;
import com.ride_together.enums.PredefinedRole;
import com.ride_together.enums.Status;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.RoleRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.EmailService;
import com.ride_together.service.OTPService;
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
import java.util.Optional;
import java.util.concurrent.ExecutionException;

@Service
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
public class UserServiceImp implements UserService {

    UserRepository userRepository;
    PasswordEncoder passwordEncoder;
    RoleRepository roleRepository;
    EmailService emailService;
    OTPService otpService;

    @Override
    @Transactional
    public UserResponse create(UserRequest userRequest) throws ExecutionException {
        Optional<Users> userExisted = userRepository.findByEmail(userRequest.getUsername());
        if (userExisted.isPresent()) {
            throw new AppException(ErrorCode.USER_NAME_EXISTED);
        }
        if (userRequest.getOtp() != null) {
            boolean validOtp = otpService.validateOTP(OTPValidateRequest.builder()
                    .key("REGISTER_" + userRequest.getUsername())
                    .otp(userRequest.getOtp())
                    .build());
            if (!validOtp) throw new AppException(ErrorCode.OTP_INVALID);
            Role role = roleRepository.findByName(PredefinedRole.USER_ROLE.getName()).orElseThrow(
                    () -> new AppException(ErrorCode.ROLE_NOT_EXISTED)
            );
            Users user = Users.builder()
                    .email(userRequest.getUsername())
                    .password(passwordEncoder.encode(userRequest.getPassword()))
                    .createdAt(ZonedDateTime.now())
                    .role(role)
                    .status(Status.ACTIVE)
                    .build();
            userRepository.save(user);
            return UserResponse.builder()
                    .id(user.getId())
                    .email(user.getEmail())
                    .role(user.getRole().getName())
                    .createdAt(user.getCreatedAt())
                    .status(user.getStatus().name())
                    .build();
        } else {
            throw new AppException(ErrorCode.OTP_INVALID);
        }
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
    @Transactional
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

    @Override
    public boolean sendOtpByEmail(EmailRequest emailRequest) {
        Optional<Users> userExisted = userRepository.findByEmail(emailRequest.getEmail());
        if (emailRequest.getEmailType().equals(EmailType.FORGET_PASSWORD.name()) && userExisted.isEmpty()) {
            throw new AppException(ErrorCode.USER_NOT_EXISTED);
        }
        if (emailRequest.getEmailType().equals(EmailType.REGISTER.name()) && userExisted.isPresent()) {
            throw new AppException(ErrorCode.USER_NAME_EXISTED);
        }
        EmailType type = null;
        String title = "";
        if (emailRequest.getEmailType().equals(EmailType.FORGET_PASSWORD.name())) {
            type = EmailType.FORGET_PASSWORD;
            title = "Lấy lại mật khẩu";
        } else if (emailRequest.getEmailType().equals(EmailType.REGISTER.name())) {
            type = EmailType.REGISTER;
            title = "Chào mừng đến với Ride Together";
        }
        return emailService.sendOtpEmail(emailRequest.getEmail(),
                type, title
        );
    }

    @Override
    public UserResponse forgetPassword(PasswordRequest request) {
        Users user = userRepository.findByEmail(request.getEmail()).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .role(user.getRole().getName())
                .createdAt(user.getCreatedAt())
                .status(user.getStatus().name())
                .build();
    }


}
