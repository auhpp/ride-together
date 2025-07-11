package com.ride_together.converter;

import com.ride_together.dto.response.PointResponse;
import com.ride_together.dto.response.RideRequestResponse;
import com.ride_together.entity.RideRequest;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RideRequestConverter {
    ModelMapper modelMapper;
    UserConverter userConverter;

    public RideRequestResponse toResponse(RideRequest rideRequest) {
        RideRequestResponse response = modelMapper.map(rideRequest, RideRequestResponse.class);
        if (rideRequest.getRoute() != null)
            response.setRoutes(
                    Arrays.stream(rideRequest.getRoute().getCoordinates()).map(
                            it -> PointResponse.builder().longitude(it.getX())
                                    .latitude(it.getY()).build()
                    ).toList()
            );
        response.setStartLocationCoordinates(PointResponse.builder()
                .longitude(rideRequest.getStartLocationCoordinates().getX())
                .latitude(rideRequest.getStartLocationCoordinates().getY())
                .build());
        response.setEndLocationCoordinates(PointResponse.builder()
                .longitude(rideRequest.getEndLocationCoordinates().getX())
                .latitude(rideRequest.getEndLocationCoordinates().getY())
                .build());
        response.setUser(userConverter.toResponse(rideRequest.getUser()));
        return response;
    }
}
