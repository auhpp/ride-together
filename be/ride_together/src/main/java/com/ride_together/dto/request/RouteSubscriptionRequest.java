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
public class RouteSubscriptionRequest {
    Long id;

    String startLocation;

    Double startLocationLongitude;

    Double startLocationLatitude;

    String endLocation;

    Double endLocationLongitude;

    Double endLocationLatitude;
}
