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
public class RideDriverPostResponse {
    Long id;

    LocalDate departureDate;

    Integer seat;

    LocationResponse startLocation;

    LocationResponse endLocation;

    String note;

    ZonedDateTime createdAt;

    ZonedDateTime updatedAt;

    UserResponse user;

    String status;

    List<PointResponse> routes;

    String canceler;
}
