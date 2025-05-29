package com.ride_together.converter;

import com.ride_together.dto.response.UserResponse;
import com.ride_together.entity.Users;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserConverter {
    ModelMapper modelMapper;

    public UserResponse toResponse(Users user) {
        UserResponse response = modelMapper.map(user, UserResponse.class);
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().getName());
        response.setGender(user.getGender() != null ? user.getGender().name() : "");
        response.setStatus(user.getStatus() != null ? user.getStatus().name() : "");
        return response;
    }

}
