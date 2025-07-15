package com.ride_together.service;

import com.ride_together.dto.request.RouteSubscriptionRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RouteSubscriptionResponse;

public interface RouteSubscriptionService {
    RouteSubscriptionResponse createRouteSubscription(RouteSubscriptionRequest request) throws IllegalAccessException;

    PageResponse<RouteSubscriptionResponse> getRouteSubscriptions(int page, int size);

    void deleteRouteSubscription(Long id);
}

