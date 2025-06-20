package com.ride_together.converter;

import com.ride_together.dto.response.UserConversationResponse;
import com.ride_together.entity.UserConversation;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserConversationConverter {
    ModelMapper modelMapper;
    UserConverter userConverter;

    public UserConversationResponse toResponse(UserConversation userConversation) {
        UserConversationResponse response = modelMapper.map(userConversation, UserConversationResponse.class);
        response.setUser(userConverter.toResponse(userConversation.getUser()));
        if (userConversation.getMessageRecipients() == null || userConversation.getMessageRecipients().isEmpty()) {
            response.setChatted(false);
        } else {
            response.setChatted(true);
        }
        return response;
    }
}
