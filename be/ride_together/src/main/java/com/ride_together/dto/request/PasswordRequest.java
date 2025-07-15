package com.ride_together.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PasswordRequest {

    String oldPassword;

    String newPassword;

    OTPValidateRequest otpValidateRequest;

}