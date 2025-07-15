package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;
import org.locationtech.jts.geom.LineString;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RouteSubscriptionSearchRequest {
    Double distance;

    LineString route;
}
