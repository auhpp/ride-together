package com.ride_together.converter;

import com.ride_together.dto.response.RoleResponse;
import com.ride_together.dto.response.UserResponse;
import com.ride_together.entity.*;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserConverter {
    ModelMapper modelMapper;

    public UserResponse toResponse(Users user) {
        UserResponse response = modelMapper.map(user, UserResponse.class);
        response.setEmail(user.getEmail());
        response.setRole(RoleResponse.builder()
                .id(user.getRole().getId())
                .name(user.getRole().getName())
                .build());
        response.setGender(user.getGender() != null ? user.getGender().name() : "");
        response.setStatus(user.getStatus() != null ? user.getStatus().name() : "");
        float rating = 0F;
        if (user.getVehicles() != null && !user.getVehicles().isEmpty()) {
            List<Vehicle> vehicles = user.getVehicles().stream().filter(
                    it -> it.getRidePosts() != null && !it.getRidePosts().isEmpty()
            ).toList();
            if (!vehicles.isEmpty()) {
                List<RidePost> ridePosts = vehicles.stream().flatMap(
                        it -> it.getRidePosts().stream().filter(
                                rp -> rp.getBookings() != null && !rp.getBookings().isEmpty()
                        )
                ).toList();
                List<Booking> bookings = ridePosts.stream().flatMap(
                        it -> it.getBookings().stream().filter(
                                b -> b.getReview() != null
                        )
                ).toList();
                if (!bookings.isEmpty()) {
                    List<Review> reviews = bookings.stream().map(
                            Booking::getReview
                    ).toList();
                    rating = (float) reviews.stream().reduce(
                            0, (acc, res) -> acc + res.getRating(), Integer::sum
                    ) / reviews.size();
                }
            }
        }
        response.setRating(rating);
        return response;
    }

}
