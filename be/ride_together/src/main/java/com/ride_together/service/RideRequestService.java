package com.ride_together.service;

import com.ride_together.dto.request.RideRequestDTO;
import com.ride_together.dto.request.RideRequestSearchDTO;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RideRequestResponse;

public interface RideRequestService {
    RideRequestResponse createRideRequest(RideRequestDTO request) throws IllegalAccessException;

    PageResponse<RideRequestResponse> getRideRequests(RideRequestSearchDTO request, int page, int size);

    void deleteRideRequest(Long id);
}
