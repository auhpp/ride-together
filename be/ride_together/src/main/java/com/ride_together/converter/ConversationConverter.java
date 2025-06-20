package com.ride_together.converter;

import com.ride_together.dto.response.ConversationResponse;
import com.ride_together.entity.Conversation;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ConversationConverter {
    ModelMapper modelMapper;
    UserConversationConverter userConversationConverter;

    public ConversationResponse toResponse(Conversation conversation) {
        ConversationResponse response = modelMapper.map(conversation, ConversationResponse.class);
        if (conversation.getUserConversations() != null && !conversation.getUserConversations().isEmpty())
            response.setUserConversations(
                    conversation.getUserConversations().stream().map(
                            userConversationConverter::toResponse
                    ).toList()
            );
        return response;
    }
}
