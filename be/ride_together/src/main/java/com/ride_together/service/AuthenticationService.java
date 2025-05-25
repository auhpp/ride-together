package com.ride_together.service;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jwt.SignedJWT;
import com.ride_together.dto.request.AuthenticationRequest;
import com.ride_together.dto.request.IntrospectRequest;
import com.ride_together.dto.response.AuthenticationResponse;
import com.ride_together.dto.response.IntrospectResponse;

import java.text.ParseException;

public interface AuthenticationService {
    AuthenticationResponse authenticate(AuthenticationRequest request) throws JOSEException;
    IntrospectResponse introspect(IntrospectRequest request) throws ParseException, JOSEException;
    String generateAccessToken(String email) throws JOSEException;
    String generateRefreshToken(String email) throws JOSEException;
    SignedJWT verifyToken(String token, boolean isRefresh) throws ParseException, JOSEException;
    void logout() throws ParseException, JOSEException;

}
