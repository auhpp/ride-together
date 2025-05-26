package com.ride_together.service;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jwt.SignedJWT;
import com.ride_together.dto.request.AuthenticationRequest;
import com.ride_together.dto.request.IntrospectRequest;
import com.ride_together.dto.response.AuthenticationResponse;
import com.ride_together.dto.response.IntrospectResponse;
import com.ride_together.enums.TokenType;

import java.text.ParseException;

public interface AuthenticationService {
    AuthenticationResponse authenticate(AuthenticationRequest request) throws JOSEException;

    IntrospectResponse introspect(IntrospectRequest request) throws ParseException, JOSEException;

    String generateToken(String email, TokenType tokenType) throws JOSEException;

    SignedJWT verifyToken(String token) throws ParseException, JOSEException;

    void logout() throws ParseException, JOSEException;

}
