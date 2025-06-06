package com.ride_together.converter;

import com.ride_together.dto.response.PointResponse;
import com.ride_together.dto.response.RidePostResponse;
import com.ride_together.entity.RidePost;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RidePostConverter {
    ModelMapper modelMapper;
    VehicleConverter vehicleConverter;
    UserConverter userConverter;

    public RidePostResponse toResponse(RidePost ridePost) {
        RidePostResponse response = modelMapper.map(ridePost, RidePostResponse.class);
        response.setVehicle(vehicleConverter.toResponse(ridePost.getVehicle()));
        response.setStartLocationCoordinates(PointResponse.builder()
                .longitude(ridePost.getStartLocationCoordinates().getX())
                .latitude(ridePost.getStartLocationCoordinates().getY())
                .build());
        response.setEndLocationCoordinates(PointResponse.builder()
                .longitude(ridePost.getEndLocationCoordinates().getX())
                .latitude(ridePost.getEndLocationCoordinates().getY())
                .build());
        response.setUser(userConverter.toResponse(ridePost.getVehicle().getUser()));
        return response;
    }
}
