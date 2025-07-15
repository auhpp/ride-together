package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserSearchRequest {
    Long id;

    String email;

    String fullName;

    String phoneNumber;

    String status;

    Long roleId;

}
