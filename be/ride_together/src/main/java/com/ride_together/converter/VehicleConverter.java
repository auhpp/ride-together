package com.ride_together.converter;

import com.ride_together.dto.response.VehicleResponse;
import com.ride_together.entity.Vehicle;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class VehicleConverter {
    ModelMapper modelMapper;

    public VehicleResponse toResponse(Vehicle vehicle) {
        return modelMapper.map(vehicle, VehicleResponse.class);
    }
}
