package com.ride_together.service;

import com.ride_together.dto.request.OTPValidateRequest;

import java.util.concurrent.ExecutionException;

public interface OTPService {
    Integer generateOTP(String key);

    Integer getOPTByKey(String key) throws ExecutionException;

    void clearOTPFromCache(String key);

    Boolean validateOTP(OTPValidateRequest request) throws ExecutionException;
}
