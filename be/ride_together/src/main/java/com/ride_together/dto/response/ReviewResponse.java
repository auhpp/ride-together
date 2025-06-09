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
public class ReviewResponse {
    Long id;
    String comment;
    Integer rating;
    RidePostResponse ridePost;
    UserResponse user;
    ZonedDateTime createdAt;
}

