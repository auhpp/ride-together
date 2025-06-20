package com.ride_together.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.ZonedDateTime;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserConversationResponse {
    Long id;
    ZonedDateTime createdAt;
    String status;
    String role;
    Boolean seen;
    UserResponse user;
    boolean chatted;
}
