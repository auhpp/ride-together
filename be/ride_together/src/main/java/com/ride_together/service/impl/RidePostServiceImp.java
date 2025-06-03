package com.ride_together.service.impl;

import com.ride_together.converter.RidePostConverter;
import com.ride_together.dto.request.RidePostRequest;
import com.ride_together.dto.request.RidePostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RidePostResponse;
import com.ride_together.dto.response.RouteResponse;
import com.ride_together.entity.RidePost;
import com.ride_together.enums.RidePostStatus;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.RidePostRepository;
import com.ride_together.repository.VehicleRepository;
import com.ride_together.service.RidePostService;
import com.ride_together.service.RouteService;
import com.ride_together.util.StringUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.locationtech.jts.geom.PrecisionModel;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RidePostServiceImp implements RidePostService {
    RidePostRepository ridePostRepository;

    VehicleRepository vehicleRepository;

    RouteService routeService;

    RidePostConverter ridePostConverter;

    Double DISTANCE_IN_METERS = 2000.0;

    @Override
    @Transactional
    public RidePostResponse createRidePost(RidePostRequest ridePostRequest) throws IllegalAccessException {
        if (ridePostRequest.getId() != null) {
            //Update ride post
            RidePost ridePost = ridePostRepository.findById(ridePostRequest.getId()).orElseThrow(
                    () -> new AppException(ErrorCode.RIDE_POST_NOT_EXISTED)
            );
            if (StringUtil.validate(ridePostRequest.getNote()))
                ridePost.setNote(ridePostRequest.getNote());
            if (ridePostRequest.getDepartureDate() != null)
                ridePost.setDepartureDate(ridePostRequest.getDepartureDate());
            if (ridePostRequest.getDepartureTime() != null)
                ridePost.setDepartureTime(ridePostRequest.getDepartureTime());
            if (ridePostRequest.getPricePerKm() != null)
                ridePost.setPricePerKm(ridePostRequest.getPricePerKm());
            if (ridePostRequest.getSeat() != null)
                ridePost.setSeat(ridePostRequest.getSeat());
            if (StringUtil.validate(ridePostRequest.getStartLocation()))
                ridePost.setStartLocation(ridePostRequest.getStartLocation());
            if (StringUtil.validate(ridePostRequest.getEndLocation()))
                ridePost.setEndLocation(ridePostRequest.getEndLocation());
            if (ridePostRequest.getVehicleId() != null)
                ridePost.setVehicle(vehicleRepository.findById(
                        ridePostRequest.getVehicleId()
                ).orElseThrow(() -> new AppException(ErrorCode.VEHICLE_NOT_EXISTED)));

            boolean updateLocation = false;
            //Update start coordinates
            if (ridePostRequest.getStartLocationLongitude() != null
                    && ridePostRequest.getStartLocationLatitude() != null) {
                Coordinate startLocationCoordinate = new Coordinate(
                        ridePostRequest.getStartLocationLongitude(),
                        ridePostRequest.getStartLocationLatitude());
                GeometryFactory startLocationGeometryFactory = new GeometryFactory(new PrecisionModel(),
                        4326);
                Point startLoacationPoint = startLocationGeometryFactory.createPoint(startLocationCoordinate);
                startLoacationPoint.setSRID(4326);
                ridePost.setStartLocationCoordinates(startLoacationPoint);
                updateLocation = true;
            }
            //Update end coordinates
            if (ridePostRequest.getEndLocationLongitude() != null
                    && ridePostRequest.getEndLocationLatitude() != null) {
                Coordinate endLocationCoordinate = new Coordinate(
                        ridePostRequest.getEndLocationLongitude(),
                        ridePostRequest.getEndLocationLatitude());
                GeometryFactory endLocationGeometryFactory = new GeometryFactory(new PrecisionModel(),
                        4326);
                Point endLoacationPoint = endLocationGeometryFactory
                        .createPoint(endLocationCoordinate);
                endLoacationPoint.setSRID(4326);
                ridePost.setEndLocationCoordinates(endLoacationPoint);
                updateLocation = true;
            }
            //Update distance and duration
            if (updateLocation) {
                String source = ridePostRequest.getStartLocationLongitude() + ","
                        + ridePostRequest.getStartLocationLatitude();
                String destination = ridePostRequest.getEndLocationLongitude() + ","
                        + ridePostRequest.getEndLocationLatitude();
                RouteResponse routeResponse = routeService.calculateDurationDirections(
                        source, destination
                );
                ridePost.setDistance(routeResponse.getDistance());
                ridePost.setDuration(routeResponse.getDuration());
            }
            ridePost.setUpdatedAt(ZonedDateTime.now());
            ridePostRepository.save(ridePost);
            return ridePostConverter.toResponse(ridePost);
        } else {
            //Create ride post
            RidePost ridePost = new RidePost();
            if (ValidationUtils.params(ridePostRequest, List.of("id", "note"))) {
                ridePost.setNote(ridePostRequest.getNote());
                ridePost.setDepartureDate(ridePostRequest.getDepartureDate());
                ridePost.setDepartureTime(ridePostRequest.getDepartureTime());
                ridePost.setPricePerKm(ridePostRequest.getPricePerKm());
                ridePost.setSeat(ridePostRequest.getSeat());
                ridePost.setCreatedAt(ZonedDateTime.now());
                ridePost.setUpdatedAt(ZonedDateTime.now());
                ridePost.setStartLocation(ridePostRequest.getStartLocation());
                ridePost.setEndLocation(ridePostRequest.getEndLocation());
                ridePost.setVehicle(vehicleRepository.findById(
                        ridePostRequest.getVehicleId()
                ).orElseThrow(() -> new AppException(ErrorCode.VEHICLE_NOT_EXISTED)));

                //Create start coordinate
                Coordinate startLocationCoordinate = new Coordinate(ridePostRequest.getStartLocationLongitude(),
                        ridePostRequest.getStartLocationLatitude());
                GeometryFactory startLocationGeometryFactory = new GeometryFactory();
                Point startLoacationPoint = startLocationGeometryFactory.createPoint(startLocationCoordinate);
                ridePost.setStartLocationCoordinates(startLoacationPoint);

                //Create end coordinate
                Coordinate endLocationCoordinate = new Coordinate(ridePostRequest.getEndLocationLongitude(),
                        ridePostRequest.getEndLocationLatitude());
                GeometryFactory endLocationGeometryFactory = new GeometryFactory();
                Point endLoacationPoint = endLocationGeometryFactory
                        .createPoint(endLocationCoordinate);
                ridePost.setEndLocationCoordinates(endLoacationPoint);

                //Create distance and duration
                String source = ridePostRequest.getStartLocationLongitude() + ","
                        + ridePostRequest.getStartLocationLatitude();
                String destination = ridePostRequest.getEndLocationLongitude() + ","
                        + ridePostRequest.getEndLocationLatitude();
                RouteResponse routeResponse = routeService.calculateDurationDirections(
                        source, destination
                );
                ridePost.setDistance(routeResponse.getDistance());
                ridePost.setDuration(routeResponse.getDuration());
                ridePost.setStatus(RidePostStatus.OPEN);
                ridePostRepository.save(ridePost);
                return ridePostConverter.toResponse(ridePost);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        }
    }

    @Override
    public PageResponse<RidePostResponse> findRidePost(
            RidePostSearchRequest ridePostRequest,
            int page, int size
    ) {
        if (ridePostRequest.getDistanceInMeters() == null) {
            ridePostRequest.setDistanceInMeters(DISTANCE_IN_METERS);
        }
        PageResponse<RidePost> ridePostPageResponse = ridePostRepository.findWithinDistance(
                ridePostRequest, page, size
        );
        return PageResponse.<RidePostResponse>builder()
                .totalPage(ridePostPageResponse.getTotalPage())
                .currentPage(page)
                .pageSize(size)
                .totalElements(ridePostPageResponse.getTotalElements())
                .data(ridePostPageResponse.getData().stream().map(
                        ridePostConverter::toResponse
                ).toList())
                .build();
    }
}
