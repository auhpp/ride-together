package com.ride_together.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;


@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RouteSubscriptionResponse {
    Long id;

    String startLocation;

    PointResponse startLocationCoordinates;

    String endLocation;

    PointResponse endLocationCoordinates;

    UserResponse user;
}
