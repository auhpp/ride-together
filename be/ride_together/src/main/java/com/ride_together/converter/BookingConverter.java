package com.ride_together.converter;

import com.ride_together.dto.response.BookingResponse;
import com.ride_together.entity.Booking;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingConverter {
    ModelMapper modelMapper;
    UserConverter userConverter;
    RidePostConverter ridePostConverter;

    public BookingResponse toResponse(Booking booking) {
        BookingResponse response = modelMapper.map(booking, BookingResponse.class);
        response.setRidePost(ridePostConverter.toResponse(booking.getRidePost()));
        response.setUser(userConverter.toResponse(booking.getUser()));
        return response;
    }
}
