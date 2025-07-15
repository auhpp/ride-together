package com.ride_together.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.List;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RideRequestResponse {
    Long id;

    LocalDate departureDate;

    Integer seat;

    String startLocation;

    PointResponse startLocationCoordinates;

    String endLocation;

    PointResponse endLocationCoordinates;

    String note;

    ZonedDateTime createdAt;

    ZonedDateTime updatedAt;

    UserResponse user;

    String status;

    List<PointResponse> routes;

    String canceler;
}
