package com.ride_together.service;

import com.ride_together.dto.request.VehicleRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.VehicleResponse;

public interface VehicleService {
    VehicleResponse createVehicle(VehicleRequest vehicleRequest);

    void deleteVehicle(Long id);

    PageResponse<VehicleResponse> getVehicles(int page, int size);
}
