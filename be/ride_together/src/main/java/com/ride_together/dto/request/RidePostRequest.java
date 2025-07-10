package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RidePostRequest {
    Long id;

    LocalDate departureDate;

    LocalTime departureTime;

    Integer seat;

    String startLocation;

    Double startLocationLongitude;

    Double startLocationLatitude;

    String endLocation;

    Double endLocationLongitude;

    Double endLocationLatitude;

    List<CoordinateRequest> routes;

    Long price;

    String priceType;

    String note;

    Long vehicleId;

    String status;
}
