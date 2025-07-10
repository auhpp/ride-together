package com.ride_together.converter;

import com.ride_together.dto.response.PointResponse;
import com.ride_together.dto.response.RidePostResponse;
import com.ride_together.entity.RidePost;
import com.ride_together.enums.BookingStatus;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

import java.util.Arrays;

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
        if (ridePost.getRoute() != null)
            response.setRoutes(
                    Arrays.stream(ridePost.getRoute().getCoordinates()).map(
                            it -> PointResponse.builder().longitude(it.getX())
                                    .latitude(it.getY()).build()
                    ).toList()
            );
        response.setStartLocationCoordinates(PointResponse.builder()
                .longitude(ridePost.getStartLocationCoordinates().getX())
                .latitude(ridePost.getStartLocationCoordinates().getY())
                .build());
        response.setEndLocationCoordinates(PointResponse.builder()
                .longitude(ridePost.getEndLocationCoordinates().getX())
                .latitude(ridePost.getEndLocationCoordinates().getY())
                .build());
        response.setUser(userConverter.toResponse(ridePost.getVehicle().getUser()));
        int seatAvailable = ridePost.getSeat();
        if (ridePost.getBookings() != null && !ridePost.getBookings().isEmpty()) {
            seatAvailable = ridePost.getSeat() - ridePost.getBookings().stream().filter(
                    it -> !it.getStatus().equals(BookingStatus.WAIT) &&
                            !it.getStatus().equals(BookingStatus.CANCEL)
            ).reduce(
                    0, (acc, res) -> acc + res.getSeat(), Integer::sum
            );
        }
        response.setSeatAvailable(seatAvailable);
        return response;
    }
}
