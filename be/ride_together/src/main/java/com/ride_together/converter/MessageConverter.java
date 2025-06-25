package com.ride_together.converter;

import com.ride_together.dto.response.MessageRecipientResponse;
import com.ride_together.dto.response.MessageResponse;
import com.ride_together.entity.Message;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class MessageConverter {
    ModelMapper modelMapper;
    UserConverter userConverter;
    ConversationConverter conversationConverter;

    public MessageResponse toResponse(Message message) {
        MessageResponse response = modelMapper.map(message, MessageResponse.class);
        response.setSenderUser(userConverter.toResponse(message.getUser()));
        response.setConversation(conversationConverter.toResponse(message.getMessageRecipients().getFirst()
                .getUserConversation().getConversation()));
        response.setMessageRecipients(
                message.getMessageRecipients().stream().map(
                        it -> MessageRecipientResponse.builder()
                                .id(it.getId())
                                .user(userConverter.toResponse(it.getUserConversation().getUser()))
                                .seen(it.getSeen())
                                .build()
                ).toList()
        );
        Message replyMess = message.getReplyMessage();
        if (replyMess != null) {
            response.setReplyMessage(
                    MessageResponse.builder()
                            .id(replyMess.getId())
                            .conversation(conversationConverter.toResponse(
                                    replyMess.getMessageRecipients().getFirst()
                                            .getUserConversation().getConversation()))
                            .content(replyMess.getContent())
                            .senderUser(userConverter.toResponse(replyMess.getUser()))
                            .build()
            );
        }
        return response;
    }
}
