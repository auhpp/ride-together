package com.ride_together.converter;

import com.ride_together.dto.response.ReviewResponse;
import com.ride_together.entity.Review;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewConverter {
    ModelMapper modelMapper;
    UserConverter userConverter;
    RidePostConverter ridePostConverter;

    public ReviewResponse toResponse(Review review) {
        ReviewResponse response = modelMapper.map(review, ReviewResponse.class);
        response.setRidePost(ridePostConverter.toResponse(review.getBooking().getRidePost()));
        response.setUser(userConverter.toResponse(review.getBooking().getUser()));
        return response;
    }
}
