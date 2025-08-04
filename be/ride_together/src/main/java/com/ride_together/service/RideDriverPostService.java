package com.ride_together.service;

import com.ride_together.dto.request.RideDriverPostRequest;
import com.ride_together.dto.request.RideDriverPostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RideDriverPostResponse;

public interface RideDriverPostService {
    RideDriverPostResponse createRideRequest(RideDriverPostRequest request) throws IllegalAccessException;

    PageResponse<RideDriverPostResponse> getRideRequests(RideDriverPostSearchRequest request, int page, int size);

    void deleteRideRequest(Long id);
}
