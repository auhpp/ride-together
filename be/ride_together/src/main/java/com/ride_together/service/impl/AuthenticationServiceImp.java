package com.ride_together.service.impl;


import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.MACVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.ride_together.dto.request.AuthenticationRequest;
import com.ride_together.dto.request.IntrospectRequest;
import com.ride_together.dto.response.AuthenticationResponse;
import com.ride_together.dto.response.IntrospectResponse;
import com.ride_together.entity.Users;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.AuthenticationService;
import com.ride_together.service.UserService;
import com.ride_together.util.SecurityUtil;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.text.ParseException;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AuthenticationServiceImp implements AuthenticationService {

    AuthenticationManagerBuilder authenticationManagerBuilder;
    UserService userService;
    UserRepository userRepository;
    @NonFinal
    @Value("${spring.jwt.signer-key}")
    String SIGNER_KEY;

    @NonFinal
    @Value("${spring.jwt.valid-duration}")
    long VALID_DURATION;

    @NonFinal
    @Value("${spring.jwt.refreshable-duration}")
    long REFRESHABLE_DURATION;

    @Override
    public AuthenticationResponse authenticate(AuthenticationRequest request) throws JOSEException {
        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword());
        Authentication authentication = authenticationManagerBuilder.getObject().authenticate(
                authenticationToken
        );
        if (authentication.isAuthenticated()) {
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(authentication);
            SecurityContextHolder.setContext(context);
            String token = generateAccessToken(authentication.getName());
            return AuthenticationResponse.builder()
                    .authenticated(authentication.isAuthenticated())
                    .accessToken(token)
                    .build();
        }
        throw new AppException(ErrorCode.UNAUTHENTICATED);
    }

    @Override
    public IntrospectResponse introspect(IntrospectRequest request) throws ParseException, JOSEException {
        String token = request.getToken();
        boolean isValid = true;
        try {
            verifyToken(token, false);
        } catch (AppException e) {
            isValid = false;
        }
        return IntrospectResponse.builder()
                .valid(isValid)
                .build();
    }

    @Override
    public SignedJWT verifyToken(String token, boolean isRefresh) throws ParseException, JOSEException {
        //create JWSVerifier pass SIGNER_KEY
        JWSVerifier verifier = new MACVerifier(SIGNER_KEY.getBytes());
        //Get SIGNER_KEY from token request
        SignedJWT signedJWT = SignedJWT.parse(token);
        //Get expiry time
        Date expiryTime = (isRefresh) ?
                new Date(signedJWT.getJWTClaimsSet().getIssueTime()
                        .toInstant().plus(REFRESHABLE_DURATION, ChronoUnit.SECONDS).toEpochMilli())
                : signedJWT.getJWTClaimsSet().getExpirationTime();
        //verify
        boolean verified = signedJWT.verify(verifier);

        if (!(verified && expiryTime.after(new Date()))) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        String email = signedJWT.getJWTClaimsSet().getSubject();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        if (Objects.equals(user.getRefreshToken(), null)) {
            throw new AppException(ErrorCode.UNAUTHENTICATED);
        }
        return signedJWT;
    }

    @Override
    public void logout() {
        String email = SecurityUtil.getCurrentUserLogin();
        userService.updateUserRefreshToken(email, null);
    }

    @Override
    public String generateAccessToken(String email) throws JOSEException {
        //Header
        JWSHeader header = new JWSHeader(JWSAlgorithm.HS512);
        //Create claims
        JWTClaimsSet claimsSet = new JWTClaimsSet.Builder()
                .subject(email)
                .issuer("ride_together.com")
                .issueTime(new Date())
                .expirationTime(new Date(
                        Instant.now().plus(VALID_DURATION, ChronoUnit.SECONDS).toEpochMilli()
                ))
                .build();
        //Payload
        Payload payload = new Payload(claimsSet.toJSONObject());

        //create jwsObject
        JWSObject jwsObject = new JWSObject(header, payload);

        //sign token
        jwsObject.sign(new MACSigner(SIGNER_KEY.getBytes()));
        return jwsObject.serialize();
    }

    public String generateRefreshToken(String email) throws JOSEException {
        //Header
        JWSHeader header = new JWSHeader(JWSAlgorithm.HS512);
        //Create claims
        JWTClaimsSet claimsSet = new JWTClaimsSet.Builder()
                .subject(email)
                .issuer("ride_together.com")
                .issueTime(new Date())
                .expirationTime(new Date(
                        Instant.now().plus(REFRESHABLE_DURATION, ChronoUnit.SECONDS).toEpochMilli()
                ))
                .build();
        //Payload
        Payload payload = new Payload(claimsSet.toJSONObject());

        //create jwsObject
        JWSObject jwsObject = new JWSObject(header, payload);

        //sign token
        jwsObject.sign(new MACSigner(SIGNER_KEY.getBytes()));
        return jwsObject.serialize();
    }


}