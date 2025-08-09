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
    RidePostResponse ridePost;
    ZonedDateTime createdAt;
    String status;
    UserResponse user;
    Integer seat;
    String canceler;
}
