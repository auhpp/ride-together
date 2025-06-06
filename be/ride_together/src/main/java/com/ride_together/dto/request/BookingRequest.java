package com.ride_together.dto.request;


import lombok.*;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BookingRequest {
    Long bookingId;
    Long ridePostId;
    String status;
    Long memberId;
    Integer seat;
}
