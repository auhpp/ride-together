package com.ride_together.repository.custom;

import com.ride_together.dto.request.RideRequestSearchDTO;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.RideRequest;

public interface RideRequestRepositoryCustom {
    PageResponse<RideRequest> findWithinDistance(RideRequestSearchDTO request, int page, int size);
}
