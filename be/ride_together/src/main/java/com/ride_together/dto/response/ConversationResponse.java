package com.ride_together.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.ZonedDateTime;
import java.util.List;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ConversationResponse {
    Long id;
    String name;
    String type;
    ZonedDateTime createdAt;
    String status;
    List<UserConversationResponse> userConversations;
}
