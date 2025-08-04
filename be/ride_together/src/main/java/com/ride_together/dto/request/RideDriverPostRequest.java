package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.util.List;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RideDriverPostRequest {
    Long id;

    LocalDate departureDate;

    Integer seat;

    String startLocation;

    Double startLocationLongitude;

    Double startLocationLatitude;

    String endLocation;

    Double endLocationLongitude;

    Double endLocationLatitude;

    List<CoordinateRequest> routes;

    String note;

    String status;
}
