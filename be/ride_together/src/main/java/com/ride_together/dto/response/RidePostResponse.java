package com.ride_together.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.util.List;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RidePostResponse {

    Long id;

    LocalDate departureDate;

    LocalTime departureTime;

    Integer seat;

    Integer seatAvailable;

    String startLocation;

    PointResponse startLocationCoordinates;

    String endLocation;

    PointResponse endLocationCoordinates;

    Long price;

    String priceType;

    String note;

    Double duration;

    Double distance;

    ZonedDateTime createdAt;

    ZonedDateTime updatedAt;

    VehicleResponse vehicle;

    UserResponse user;

    String status;

    List<PointResponse> routes;

    String canceler;
}
