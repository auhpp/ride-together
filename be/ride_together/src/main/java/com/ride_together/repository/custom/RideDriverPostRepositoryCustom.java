package com.ride_together.repository.custom;

import com.ride_together.dto.request.RideDriverPostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.RideDriverPost;

public interface RideDriverPostRepositoryCustom {
    PageResponse<RideDriverPost> findWithinDistance(RideDriverPostSearchRequest request, int page, int size);
}
