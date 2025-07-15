package com.ride_together.service.impl;

import com.google.common.cache.CacheBuilder;
import com.google.common.cache.CacheLoader;
import com.google.common.cache.LoadingCache;
import com.ride_together.dto.request.OTPValidateRequest;
import com.ride_together.service.OTPService;
import lombok.AccessLevel;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.stereotype.Service;

import java.util.Random;
import java.util.concurrent.TimeUnit;

@Service
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class OTPServiceImpl implements OTPService {
    @NonFinal
    LoadingCache<String, Integer> otpCache;

    public OTPServiceImpl() {
        super();
        int EXPIRE_MIN = 5;
        otpCache = CacheBuilder.newBuilder()
                .expireAfterWrite(EXPIRE_MIN, TimeUnit.MINUTES)
                .build(new CacheLoader<>() {
                    @Override
                    public Integer load(String key) throws Exception {
                        return 0;
                    }
                });
    }

    @Override
    public Integer generateOTP(String key) {
        Random random = new Random();
        int otp = 100000 + random.nextInt(900000);
        otpCache.put(key, otp);
        return otp;
    }

    @Override
    public Integer getOPTByKey(String key) {
        return otpCache.getIfPresent(key);
    }

    @Override
    public void clearOTPFromCache(String key) {
        otpCache.invalidate(key);
    }

    @Override
    public Boolean validateOTP(OTPValidateRequest request) {
        // get OTP from cache
        Integer cacheOTP = this.getOPTByKey(request.getKey());
        if (cacheOTP != null && cacheOTP.equals(request.getOtp())) {
//            this.clearOTPFromCache(request.getKey());
            return true;
        }
        return false;
    }
}