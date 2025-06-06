package com.ride_together.service;

import com.ride_together.dto.request.RidePostRequest;
import com.ride_together.dto.request.RidePostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RidePostResponse;

public interface RidePostService {
    RidePostResponse createRidePost(RidePostRequest ridePostRequest) throws IllegalAccessException;

    PageResponse<RidePostResponse> findRidePost(RidePostSearchRequest ridePostRequest,
                                                int page, int size);

    void deleteRidePost(Long id);
}
