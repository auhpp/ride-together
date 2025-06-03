package com.ride_together.service;

import com.ride_together.dto.response.RouteResponse;

public interface RouteService {
    RouteResponse calculateDurationDirections(String source, String destination);
}
