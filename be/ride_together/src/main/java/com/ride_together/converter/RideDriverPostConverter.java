package com.ride_together.converter;

import com.ride_together.dto.response.LocationResponse;
import com.ride_together.dto.response.PointResponse;
import com.ride_together.dto.response.RideDriverPostResponse;
import com.ride_together.entity.RideDriverPost;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RideDriverPostConverter {
    ModelMapper modelMapper;
    UserConverter userConverter;

    public RideDriverPostResponse toResponse(RideDriverPost rideDriverPost) {
        RideDriverPostResponse response = modelMapper.map(rideDriverPost, RideDriverPostResponse.class);
        if (rideDriverPost.getRoute() != null)
            response.setRoutes(
                    Arrays.stream(rideDriverPost.getRoute().getCoordinates()).map(
                            it -> PointResponse.builder().longitude(it.getX())
                                    .latitude(it.getY()).build()
                    ).toList()
            );
        response.setStartLocation(LocationResponse.builder()
                .name(rideDriverPost.getStartLocation())
                .longitude(rideDriverPost.getStartLocationCoordinates().getX())
                .latitude(rideDriverPost.getStartLocationCoordinates().getY())
                .build());
        response.setEndLocation(LocationResponse.builder()
                .name(rideDriverPost.getEndLocation())
                .longitude(rideDriverPost.getEndLocationCoordinates().getX())
                .latitude(rideDriverPost.getEndLocationCoordinates().getY())
                .build());
        response.setUser(userConverter.toResponse(rideDriverPost.getUser()));
        return response;
    }
}
