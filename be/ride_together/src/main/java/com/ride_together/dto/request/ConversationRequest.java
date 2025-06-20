package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.List;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ConversationRequest {
    Long id;
    String name;
    String type;
    List<UserConversationRequest> userConversations;
    String status;
}
