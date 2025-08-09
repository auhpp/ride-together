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
public class BookingSearchRequest {
    Long id;
    Long customerId;
    Long ridePostId;
    List<String> statuses;

}
