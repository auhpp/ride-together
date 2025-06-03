package com.ride_together.repository.custom;

import com.ride_together.dto.request.RidePostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.RidePost;

public interface RidePostRepositoryCustom {
    PageResponse<RidePost> findWithinDistance(RidePostSearchRequest ridePostRequest, int page, int size);
}
