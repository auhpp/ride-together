package com.ride_together.repository.custom;

import com.ride_together.dto.request.RouteSubscriptionSearchRequest;

import java.util.List;

public interface RouteSubscriptionRepositoryCustom {
    List<Long> findAllByRoute(RouteSubscriptionSearchRequest request);

}
