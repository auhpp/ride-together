package com.ride_together.dto.response;

import com.ride_together.enums.MessageStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.ZonedDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {
    private Long id;
    private String content;
    private MessageStatus status;
    private UserResponse senderUser;
    private ConversationResponse conversation;
    private List<MessageRecipientResponse> messageRecipients;
    private MessageResponse replyMessage;
    private ZonedDateTime createdAt;
}
