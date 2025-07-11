package com.ride_together.service.impl;

import com.ride_together.converter.VehicleConverter;
import com.ride_together.dto.request.VehicleRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.VehicleResponse;
import com.ride_together.entity.Users;
import com.ride_together.entity.Vehicle;
import com.ride_together.enums.VehicleType;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.UserRepository;
import com.ride_together.repository.VehicleRepository;
import com.ride_together.service.VehicleService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;

@Service
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
public class VehicleServiceImpl implements VehicleService {

    VehicleRepository vehicleRepository;
    VehicleConverter vehicleConverter;
    UserRepository userRepository;

    @Override
    @Transactional
    public VehicleResponse createVehicle(VehicleRequest vehicleRequest) {
        if (vehicleRequest.getId() != null) {
            Vehicle vehicle = vehicleRepository.findById(vehicleRequest.getId()).orElseThrow(
                    () -> new AppException(ErrorCode.VEHICLE_NOT_EXISTED)
            );
            if (StringUtil.validate(vehicleRequest.getBrand())) {
                vehicle.setBrand(vehicleRequest.getBrand());
            }
            if (StringUtil.validate(vehicleRequest.getColor())) {
                vehicle.setColor(vehicleRequest.getColor());
            }
            if (vehicleRequest.getSeat() != null) {
                vehicle.setSeat(vehicleRequest.getSeat());
            }
            if (StringUtil.validate(vehicleRequest.getModel())) {
                vehicle.setModel(vehicleRequest.getModel());
            }
            if (StringUtil.validate(vehicleRequest.getType())) {
                if (vehicleRequest.getType().equals(VehicleType.MOTORBIKE.name())) {
                    vehicle.setType(VehicleType.MOTORBIKE);
                } else if (vehicleRequest.getType().equals(VehicleType.CAR.name())) {
                    vehicle.setType(VehicleType.CAR);
                }
            }
            if (vehicleRequest.getManufactureYear() != null) {
                vehicle.setManufactureYear(vehicleRequest.getManufactureYear());
            }
            vehicle.setUpdatedAt(ZonedDateTime.now());
            vehicleRepository.save(vehicle);
            return vehicleConverter.toResponse(vehicle);
        } else {
            Vehicle vehicle = new Vehicle();
            String email = SecurityUtil.getCurrentUserLogin();
            Users user = userRepository.findByEmail(email).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            vehicle.setUser(user);
            if (StringUtil.validate(vehicleRequest.getBrand()) && StringUtil.validate(vehicleRequest.getColor())
                    && vehicleRequest.getSeat() != null && vehicleRequest.getManufactureYear() != null
                    && StringUtil.validate(vehicleRequest.getModel()) &&
                    StringUtil.validate(vehicleRequest.getType())
            ) {
                vehicle.setBrand(vehicleRequest.getBrand());
                vehicle.setColor(vehicleRequest.getColor());
                vehicle.setSeat(vehicleRequest.getSeat());
                if (vehicleRequest.getType().equals(VehicleType.CAR.name())) {
                    vehicle.setType(VehicleType.CAR);
                } else if (vehicleRequest.getType().equals(VehicleType.MOTORBIKE.name())) {
                    vehicle.setType(VehicleType.MOTORBIKE);
                }
                vehicle.setModel(vehicleRequest.getModel());
                vehicle.setManufactureYear(vehicleRequest.getManufactureYear());
                vehicle.setCreatedAt(ZonedDateTime.now());
                vehicle.setUpdatedAt(ZonedDateTime.now());
                vehicleRepository.save(vehicle);
                return vehicleConverter.toResponse(vehicle);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        }
    }

    @Override
    @Transactional
    public void deleteVehicle(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id).orElseThrow(
                () -> new AppException(ErrorCode.VEHICLE_NOT_EXISTED)
        );
        if (vehicle.getRidePosts() != null && vehicle.getRidePosts().isEmpty()) {
            vehicleRepository.delete(vehicle);
        } else {
            throw new AppException(ErrorCode.DELETE_FAIL);
        }
    }

    @Override
    public PageResponse<VehicleResponse> getVehicles(
            int page, int size
    ) {
        String email = SecurityUtil.getCurrentUserLogin();
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<Vehicle> vehicles = vehicleRepository.findByEmail(email, pageable);
        return PageResponse.<VehicleResponse>builder()
                .currentPage(page)
                .totalElements(vehicles.getTotalElements())
                .pageSize(size)
                .totalPage(vehicles.getTotalPages())
                .data(vehicles.stream().map(
                        vehicleConverter::toResponse
                ).toList())
                .build();
    }
}
