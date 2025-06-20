package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserConversationRequest {
    Long id;
    String role;
    String status;
    Boolean seen;
    Long userId;
    Long conversationId;
}
