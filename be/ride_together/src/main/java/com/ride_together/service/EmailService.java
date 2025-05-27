package com.ride_together.service;

import com.ride_together.enums.EmailType;

public interface EmailService {
    Boolean sendOtpEmail(String email, EmailType type, String title);

}
