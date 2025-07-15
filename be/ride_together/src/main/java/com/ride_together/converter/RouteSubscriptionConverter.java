package com.ride_together.converter;

import com.ride_together.dto.response.PointResponse;
import com.ride_together.dto.response.RouteSubscriptionResponse;
import com.ride_together.entity.RouteSubscription;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RouteSubscriptionConverter {
    ModelMapper modelMapper;
    UserConverter userConverter;

    public RouteSubscriptionResponse toResponse(RouteSubscription routeSubscription) {
        RouteSubscriptionResponse response = modelMapper.map(routeSubscription, RouteSubscriptionResponse.class);
        response.setStartLocationCoordinates(PointResponse.builder()
                .longitude(routeSubscription.getStartLocationCoordinates().getX())
                .latitude(routeSubscription.getStartLocationCoordinates().getY())
                .build());
        response.setEndLocationCoordinates(PointResponse.builder()
                .longitude(routeSubscription.getEndLocationCoordinates().getX())
                .latitude(routeSubscription.getEndLocationCoordinates().getY())
                .build());
        response.setUser(userConverter.toResponse(routeSubscription.getUser()));
        return response;
    }
}
