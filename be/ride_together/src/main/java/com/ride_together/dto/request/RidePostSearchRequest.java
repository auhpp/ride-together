package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RidePostSearchRequest {
    Double startLocationLongitude;

    Double startLocationLatitude;

    Double endLocationLongitude;

    Double endLocationLatitude;

    LocalDate departureDate;

    Integer seat;

    Double distanceInMeters;

    Long userId;

    Long customerId;

    Long id;
}
