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
public class BookingResponse {
    Long id;
    Long ridePostId;
    ZonedDateTime createdAt;
    String status;
    UserResponse user;
    Integer seat;
}
