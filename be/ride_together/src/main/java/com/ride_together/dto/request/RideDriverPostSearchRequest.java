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
public class RideDriverPostSearchRequest {
    Double startLocationLongitude;

    Double startLocationLatitude;

    Double endLocationLongitude;

    Double endLocationLatitude;

    LocalDate departureDate;

    Double distanceInMeters;

    Long userId;

    String userEmail;

    String userPhoneNumber;

    String fullName;

    Long id;

    String status;

}
