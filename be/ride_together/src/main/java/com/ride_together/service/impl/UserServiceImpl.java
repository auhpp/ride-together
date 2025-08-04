package com.ride_together.service.impl;

import com.ride_together.converter.UserConverter;
import com.ride_together.dto.request.*;
import com.ride_together.dto.response.ImageResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.UserResponse;
import com.ride_together.entity.Role;
import com.ride_together.entity.Users;
import com.ride_together.enums.*;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.RoleRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.repository.specification.BaseSpecification;
import com.ride_together.repository.specification.SearchCriteria;
import com.ride_together.service.EmailService;
import com.ride_together.service.ImageService;
import com.ride_together.service.OTPService;
import com.ride_together.service.UserService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import io.minio.errors.*;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.ZonedDateTime;
import java.util.Objects;
import java.util.Optional;
import java.util.concurrent.ExecutionException;

@Service
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    UserRepository userRepository;
    PasswordEncoder passwordEncoder;
    RoleRepository roleRepository;
    EmailService emailService;
    OTPService otpService;
    UserConverter userConverter;
    ImageService imageService;

    @Override
    @Transactional
    public UserResponse createAccount(AccountRequest userRequest) throws ExecutionException {
        Optional<Users> userExisted = userRepository.findByEmail(userRequest.getUsername());
        if (userExisted.isPresent()) {
            throw new AppException(ErrorCode.USER_NAME_EXISTED);
        }
        if (userRequest.getOtp() != null && userRequest.getPassword() != null) {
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
            return userConverter.toResponse(user);
        } else {
            throw new AppException(ErrorCode.OTP_INVALID);
        }
    }

    @Override
    public PageResponse<UserResponse> getUsers(UserSearchRequest userSearchRequest, int page, int size) {
        Specification<Users> spec = Specification.where((root, query, criteriaBuilder) ->
                criteriaBuilder.conjunction());
        String email = SecurityUtil.getCurrentUserLogin();
        BaseSpecification<Users> specCurrentUser = new BaseSpecification<>(
                SearchCriteria.builder()
                        .key("email")
                        .value(email)
                        .operation("!=")
                        .build()
        );
        spec = spec.and(specCurrentUser);
        if (!Objects.equals(userSearchRequest.getId(), null)
        ) {
            BaseSpecification<Users> specId = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("id")
                            .value(userSearchRequest.getId())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specId);
        }
        if (!Objects.equals(userSearchRequest.getRoleId(), null)
        ) {
            BaseSpecification<Users> specRoleId = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("id")
                            .value(userSearchRequest.getRoleId())
                            .nameObject("role")
                            .operation("=")
                            .build()
            );
            spec = spec.and(specRoleId);
        }
        if (StringUtil.validate(userSearchRequest.getFullName())
        ) {
            BaseSpecification<Users> specName = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("fullName")
                            .value(userSearchRequest.getFullName())
                            .operation(":")
                            .build()
            );
            spec = spec.and(specName);
        }
        if (StringUtil.validate(userSearchRequest.getEmail())) {
            BaseSpecification<Users> specEmail = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("email")
                            .value(userSearchRequest.getEmail())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specEmail);
        }
        if (StringUtil.validate(userSearchRequest.getPhoneNumber())) {
            BaseSpecification<Users> specPhoneNumber = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("phoneNumber")
                            .value(userSearchRequest.getPhoneNumber())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specPhoneNumber);
        }
        if (StringUtil.validate(userSearchRequest.getStatus())) {
            BaseSpecification<Users> specStatus = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("status")
                            .value(userSearchRequest.getStatus())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specStatus);
        }
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<Users> pageData = userRepository.findAll(spec, pageable);
        return PageResponse.<UserResponse>builder()
                .currentPage(page)
                .totalElements(pageData.getTotalElements())
                .totalPage(pageData.getTotalPages())
                .pageSize(pageData.getSize())
                .data(pageData.getContent().stream().map(
                        userConverter::toResponse
                ).toList())
                .build();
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
        return userConverter.toResponse(user);
    }

    @Override
    @Transactional
    public UserResponse changeUserRole(Long id, Long userId) {
        Role role = roleRepository.findById(id).orElseThrow(
                () -> new AppException(ErrorCode.ROLE_NOT_EXISTED)
        );
        Users user = userRepository.findById(userId).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        user.setRole(role);
        userRepository.save(user);
        return userConverter.toResponse(user);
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
    @Transactional
    public UserResponse forgetPassword(PasswordRequest request)
            throws ExecutionException {
        if (StringUtil.validate(request.getOtpValidateRequest().getKey()) && request.getOtpValidateRequest().getOtp() != null
                && StringUtil.validate(request.getNewPassword())) {
            boolean valid = otpService.validateOTP(OTPValidateRequest.builder()
                    .otp(request.getOtpValidateRequest().getOtp())
                    .key(OTPType.FORGET_PASSWORD.name() + "_" + request.getOtpValidateRequest().getKey())
                    .build());
            if (!valid) {
                throw new AppException(ErrorCode.OTP_INVALID);
            } else {
                otpService.clearOTPFromCache(OTPType.FORGET_PASSWORD.name() + "_" + request.getOtpValidateRequest().getKey());
            }
            Users user = userRepository.findByEmail(request.getOtpValidateRequest().getKey()).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);
            return userConverter.toResponse(user);
        } else {
            throw new AppException(ErrorCode.PARAMS_NOT_VALID);
        }
    }

    @Override
    @Transactional
    public UserResponse createUser(UserRequest userRequest) {
        if (userRequest.getId() != null) {
            Users user = userRepository.findById(userRequest.getId()).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            if (StringUtil.validate(userRequest.getFullName())) {
                user.setFullName(userRequest.getFullName());
            }
            if (userRequest.getPhoneNumber() != null) {
                user.setPhoneNumber(userRequest.getPhoneNumber());
            }
            if (StringUtil.validate(userRequest.getAddress())) {
                user.setAddress(userRequest.getAddress());
            }
            if (StringUtil.validate(userRequest.getGender())) {
                user.setGender(Objects.equals(userRequest.getGender(), Gender.MALE.name()) ?
                        Gender.MALE : Gender.FEMALE
                );
            }
            if (!Objects.equals(userRequest.getDateOfBirth(), null)) {
                user.setDateOfBirth(userRequest.getDateOfBirth());
            }
            if (userRequest.getBiography() != null) {
                user.setBiography(userRequest.getBiography());
            }
            if (!Objects.equals(userRequest.getDrivingExperience(), null)) {
                user.setDrivingExperience(userRequest.getDrivingExperience());
            }
            if (StringUtil.validate(userRequest.getStatus())) {
                user.setStatus(Objects.equals(userRequest.getStatus(), Status.ACTIVE.name()) ?
                        Status.ACTIVE : Status.INACTIVE
                );
            }
            userRepository.save(user);
            return userConverter.toResponse(user);
        } else {
            throw new AppException(ErrorCode.USER_NOT_EXISTED);
        }
    }

    @Override
    @Transactional
    public UserResponse uploadAvatar(MultipartFile file) throws IOException,
            ServerException, InsufficientDataException, ErrorResponseException, NoSuchAlgorithmException,
            InvalidKeyException, InvalidResponseException, XmlParserException, InternalException {
        String email = SecurityUtil.getCurrentUserLogin();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        if (StringUtil.validate(user.getAvatar())) {
            imageService.deleteImg(user.getAvatar());
        }
        String folder = "avatar/" + email;
        ImageResponse imageResponse = imageService.saveImage(file, folder);
        user.setAvatar(imageResponse.getFilePath());
        userRepository.save(user);
        return userConverter.toResponse(user);
    }

    @Override
    public UserResponse getMyInfo() {
        String email = SecurityUtil.getCurrentUserLogin();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        return userConverter.toResponse(user);
    }

    @Override
    public UserResponse findById(Long id) {
        if (id != null) {
            Users user = userRepository.findById(id).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            return userConverter.toResponse(user);
        } else throw new AppException(ErrorCode.PARAMS_NOT_VALID);
    }

    @Override
    @Transactional
    public UserResponse resetPassword(PasswordRequest request) {
        if (StringUtil.validate(request.getOldPassword())) {
            String email = SecurityUtil.getCurrentUserLogin();
            Users user = userRepository.findByEmail(email).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            boolean valid = passwordEncoder.matches(request.getOldPassword(), user.getPassword());
            if (!valid) throw new AppException(ErrorCode.WRONG_PASSWORD);
            if (StringUtil.validate(request.getNewPassword())) {
                if (request.getOldPassword().equals(request.getNewPassword())) {
                    throw new AppException(ErrorCode.WRONG_PASSWORD);
                }
                user.setPassword(passwordEncoder.encode(request.getNewPassword()));
                userRepository.save(user);
            }
            return userConverter.toResponse(user);
        }
        throw new AppException(ErrorCode.PARAMS_NOT_VALID);
    }

}
