package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ReviewSearchRequest {
    Long userId;
    Long ridePostId;
    Long customerId;
}
