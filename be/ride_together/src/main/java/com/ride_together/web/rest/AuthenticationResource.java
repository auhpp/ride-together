package com.ride_together.web.rest;


import com.nimbusds.jose.JOSEException;
import com.nimbusds.jwt.SignedJWT;
import com.ride_together.dto.request.AuthenticationRequest;
import com.ride_together.dto.response.AuthenticationResponse;
import com.ride_together.service.AuthenticationService;
import com.ride_together.service.UserService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.text.ParseException;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AuthenticationResource {
    @NonFinal
    @Value("${spring.jwt.refreshable-duration}")
    long REFRESHABLE_DURATION;

    AuthenticationService authenticationService;
    UserService userService;

    @PostMapping("/token")
    public ResponseEntity<AuthenticationResponse> authenticate(
            @Valid @RequestBody AuthenticationRequest request) throws JOSEException {
        AuthenticationResponse authenticationResponse = authenticationService.authenticate(request);
        SecurityContext context = SecurityContextHolder.getContext();
        Authentication authentication = context.getAuthentication();
        String refreshToken = authenticationService.generateRefreshToken(authentication.getName());
        ResponseCookie responseCookie = ResponseCookie.from("refresh_token",
                        refreshToken)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(REFRESHABLE_DURATION)
                .build();
        userService.updateUserRefreshToken(authentication.getName(), refreshToken);
        return ResponseEntity
                .status(HttpStatus.OK)
                .header(HttpHeaders.SET_COOKIE, responseCookie.toString())
                .body(authenticationResponse);
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthenticationResponse> refreshToken(
            @CookieValue(name = "refresh_token", defaultValue = "") String refreshToken
    ) throws ParseException, JOSEException {
        //Verify refresh token
        SignedJWT signedJWT = authenticationService.verifyToken(refreshToken, true);
        String email = signedJWT.getJWTClaimsSet().getSubject();
        userService.getUserByRefreshTokenAndEmail(refreshToken, email);
        String newRefreshToken = authenticationService.generateRefreshToken(
                email);
        String accessToken = authenticationService.generateAccessToken(email);
        ResponseCookie responseCookie = ResponseCookie.from("refresh_token",
                        newRefreshToken)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(REFRESHABLE_DURATION)
                .build();
        userService.updateUserRefreshToken(email, newRefreshToken);
        return ResponseEntity
                .status(HttpStatus.OK)
                .header(HttpHeaders.SET_COOKIE, responseCookie.toString())
                .body(AuthenticationResponse.builder()
                        .authenticated(true)
                        .accessToken(accessToken)
                        .build());
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout() throws ParseException, JOSEException {
        authenticationService.logout();
        ResponseCookie deleteSpringCookie = ResponseCookie.from("refresh_token",
                        null)
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(0)
                .build();
        return ResponseEntity
                .ok()
                .header(HttpHeaders.SET_COOKIE, deleteSpringCookie.toString())
                .build();
    }
}
