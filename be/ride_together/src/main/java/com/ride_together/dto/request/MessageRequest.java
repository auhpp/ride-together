package com.ride_together.dto.request;

import com.ride_together.enums.MessageStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageRequest {
    private Long id;
    private String content;
    private MessageStatus status;
    private Long conversationId;
    private Long replyMessageId;
    private Long receiverId;
}
