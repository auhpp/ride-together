package com.ride_together.service.impl;


import com.ride_together.enums.EmailType;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.service.EmailService;
import com.ride_together.service.OTPService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.stereotype.Service;

import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@EnableAsync
public class EmailServiceImpl implements EmailService {

    JavaMailSender sender;
    OTPService otpService;

    @Async
    public void send(String to, String email, String subject) {
        try {
            MimeMessage mimeMessage = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "utf-8");
            helper.setText(email, true);
            helper.setTo(to);
            helper.setSubject(subject);
            sender.send(mimeMessage);
        } catch (MessagingException e) {
            System.out.println("Email invalid!");
        }
    }

    public static boolean patternMatches(String emailAddress, String regexPattern) {
        return Pattern.compile(regexPattern)
                .matcher(emailAddress)
                .matches();
    }

    @Override
    public Boolean sendOtpEmail(String email, EmailType type, String title) {
        String regexPattern = "^(?=.{1,64}@)[A-Za-z0-9\\+_-]+(\\.[A-Za-z0-9\\+_-]+)*@"
                + "[^-][A-Za-z0-9\\+-]+(\\.[A-Za-z0-9\\+-]+)*(\\.[A-Za-z]{2,})$";
        if (patternMatches(email, regexPattern)) {
            // generate otp
            Integer otpValue = otpService.generateOTP(type.name() + "_" + email);
            System.out.println(otpValue);
            if (otpValue == -1) {
                return false;
            }
            // generate emailDTO object
            // send generated e-mail
            String actionMessage = "";
            if (type.equals(EmailType.REGISTER)) {
                actionMessage = "Xác nhận tạo tài khoản";
            } else if (type.equals(EmailType.FORGET_PASSWORD)) {
                actionMessage = "Thay đổi mật khẩu";
            }
            send(email, buildSendOtpForCreateAccount(actionMessage, otpValue), title);
            return true;
        } else {
            throw new AppException(ErrorCode.EMAIL_INVALID);
        }
    }

    private String buildSendOtpForCreateAccount(String actionMessage, int otp) {
        return "<div style=\"max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; color: #333; border: 1px solid #e0e0e0; padding: 30px; border-radius: 10px; background-color: #f9f9f9;\">\n" +
                "  <div style=\"text-align: center;\">\n" +
                "    <h1 style=\"color: #009B49; margin-bottom: 5px;\">Ride Together</h1>\n" +
                "    <h2 style=\"color: #2e6c80; margin-top: 0;\">Xác nhận yêu cầu</h2>\n" +
                "  </div>\n" +
                "  <p>Xin chào,</p>\n" +
                "  <p>Chúng tôi nhận được yêu cầu " + actionMessage + " từ quý khách.</p>\n" +
                "  <p>Vui lòng sử dụng mã OTP dưới đây để tiếp tục:</p>\n" +
                "  <div style=\"text-align: center; margin: 20px 0;\">\n" +
                "    <span style=\"font-size: 28px; font-weight: bold; color: #009B49;\">" + otp + "</span>\n" +
                "  </div>\n" +
                "  <p><strong>Lưu ý:</strong> Mã OTP chỉ có hiệu lực trong vòng <strong>5 phút</strong>.</p>\n" +
                "  <p>Nếu quý khách không thực hiện yêu cầu này, vui lòng bỏ qua email này.</p>\n" +
                "  <p style=\"margin-top: 30px;\">Cảm ơn quý khách đã sử dụng dịch vụ của chúng tôi.<br />Chúc quý khách một ngày tốt lành!</p>\n" +
                "  <p style=\"font-size: 12px; color: #999;\">* Xin vui lòng không trả lời email này. Đây là email được gửi tự động từ hệ thống.</p>\n" +
                "</div>";
    }
}
