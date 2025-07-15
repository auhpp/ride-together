package com.ride_together.configuration;

import com.ride_together.entity.Users;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.UserRepository;
import com.ride_together.util.SecurityUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import java.util.Arrays;
import java.util.Objects;

public class PermissionInterceptor implements HandlerInterceptor {
    private final String[] PRIVATE_POST_ENDPOINTS = {
            "/users/{userId}/role/{id}", "/role"
    };
    private final String[] PRIVATE_GET_ENDPOINTS = {
            "/users"
    };
    private final String[] PRIVATE_DELETE_ENDPOINTS = {
    };

    @Autowired
    private UserRepository userRepository;

    @Override
    public boolean preHandle(
            HttpServletRequest request,
            HttpServletResponse response, Object handler) {
        String path = (String) request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        String httpMethod = request.getMethod();

        String email = SecurityUtil.getCurrentUserLogin();
        if (!Objects.equals(email, "") && email != null) {
            Users user = userRepository.findByEmail(email).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            String role = user.getRole().getName();
            if (Objects.equals(httpMethod, "GET") &&
                    Arrays.asList(PRIVATE_GET_ENDPOINTS).contains(path)) {
                if (Objects.equals(role, "ADMIN")) {
                    return true;
                } else {
                    throw new AppException(ErrorCode.FORBIDDEN);
                }
            } else if (Objects.equals(httpMethod, "POST") &&
                    Arrays.asList(PRIVATE_POST_ENDPOINTS).contains(path)) {
                if (Objects.equals(role, "ADMIN")) {
                    return true;
                } else {
                    throw new AppException(ErrorCode.FORBIDDEN);
                }
            }
        } else {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return true;
    }
}
