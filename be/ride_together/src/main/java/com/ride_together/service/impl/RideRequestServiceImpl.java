package com.ride_together.service.impl;

import com.ride_together.converter.RideRequestConverter;
import com.ride_together.dto.request.NotificationRequest;
import com.ride_together.dto.request.RideRequestDTO;
import com.ride_together.dto.request.RideRequestSearchDTO;
import com.ride_together.dto.request.RouteSubscriptionSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RideRequestResponse;
import com.ride_together.entity.RideRequest;
import com.ride_together.entity.Users;
import com.ride_together.enums.*;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.RideRequestRepository;
import com.ride_together.repository.RouteSubscriptionRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.NotificationService;
import com.ride_together.service.RideRequestService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.locationtech.jts.geom.*;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RideRequestServiceImpl implements RideRequestService {

    RideRequestRepository rideRequestRepository;
    RideRequestConverter rideRequestConverter;
    UserRepository userRepository;
    Double DISTANCE_IN_METERS = 20000.0;
    NotificationService notificationService;
    RouteSubscriptionRepository routeSubscriptionRepository;

    @Override
    @Transactional
    public RideRequestResponse createRideRequest(RideRequestDTO request) throws IllegalAccessException {
        if (request.getId() != null) {
            //Update ride request
            RideRequest rideRequest = rideRequestRepository.findById(request.getId()).orElseThrow(
                    () -> new AppException(ErrorCode.RIDE_REQUEST_NOT_EXISTED)
            );
            if (StringUtil.validate(request.getNote()))
                rideRequest.setNote(request.getNote());
//            if (request.getDepartureDate() != null)
//                rideRequest.setDepartureDate(request.getDepartureDate());
//            if (request.getSeat() != null)
//                rideRequest.setSeat(request.getSeat());
//            if (StringUtil.validate(request.getStartLocation()))
//                rideRequest.setStartLocation(request.getStartLocation());
//            if (StringUtil.validate(request.getEndLocation()))
//                rideRequest.setEndLocation(request.getEndLocation());

            //Update status
            if (StringUtil.validate(request.getStatus())) {
                if (request.getStatus().equals(RideRequestStatus.FOUND.name())) {
                    rideRequest.setStatus(RideRequestStatus.FOUND);
                } else if (request.getStatus().equals(RideRequestStatus.WAIT.name())) {
                    rideRequest.setStatus(RideRequestStatus.WAIT);
                } else if (request.getStatus().equals(RideRequestStatus.CANCEL.name())) {
                    String email = SecurityUtil.getCurrentUserLogin();
                    Users user = userRepository.findByEmail(email).orElseThrow(
                            () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                    );
                    if (user.getRole().getName().equals(PredefinedRole.ADMIN_ROLE.getName())) {
                        rideRequest.setCanceler(Canceler.ADMIN);
                    } else {
                        rideRequest.setCanceler(Canceler.OWNER);
                    }
                    rideRequest.setStatus(RideRequestStatus.CANCEL);
                }
            }

            //Update start coordinates
//            if (request.getStartLocationLongitude() != null
//                    && request.getStartLocationLatitude() != null) {
//                Coordinate startLocationCoordinate = new Coordinate(
//                        request.getStartLocationLongitude(),
//                        request.getStartLocationLatitude());
//                GeometryFactory startLocationGeometryFactory = new GeometryFactory(new PrecisionModel(),
//                        4326);
//                Point startLoacationPoint = startLocationGeometryFactory.createPoint(startLocationCoordinate);
//                startLoacationPoint.setSRID(4326);
//                rideRequest.setStartLocationCoordinates(startLoacationPoint);
//            }
//            //Update end coordinates
//            if (request.getEndLocationLongitude() != null
//                    && request.getEndLocationLatitude() != null) {
//                Coordinate endLocationCoordinate = new Coordinate(
//                        request.getEndLocationLongitude(),
//                        request.getEndLocationLatitude());
//                GeometryFactory endLocationGeometryFactory = new GeometryFactory(new PrecisionModel(),
//                        4326);
//                Point endLoacationPoint = endLocationGeometryFactory
//                        .createPoint(endLocationCoordinate);
//                endLoacationPoint.setSRID(4326);
//                rideRequest.setEndLocationCoordinates(endLoacationPoint);
//            }
//            if (request.getRoutes() != null && !request.getRoutes().isEmpty()) {
//                //Create route
//                List<Coordinate> coordinates = request.getRoutes().stream().map(
//                        it -> new Coordinate(it.getLongitude(), it.getLatitude())
//                ).toList();
//                GeometryFactory geometryFactory = new GeometryFactory();
//                Coordinate[] coordinateArray = coordinates.toArray(new Coordinate[0]);
//                LineString route = geometryFactory.createLineString(coordinateArray);
//                rideRequest.setRoute(route);
//            }

            rideRequest.setUpdatedAt(ZonedDateTime.now());
            rideRequestRepository.save(rideRequest);
            return rideRequestConverter.toResponse(rideRequest);
        } else {
            //Create ride request
            RideRequest rideRequest = new RideRequest();

            if (ValidationUtils.params(request, List.of("id", "note"))) {
                String email = SecurityUtil.getCurrentUserLogin();
                Users user = userRepository.findByEmail(email).orElseThrow(
                        () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                );
                rideRequest.setUser(user);
                rideRequest.setNote(request.getNote());
                rideRequest.setDepartureDate(request.getDepartureDate());

                rideRequest.setSeat(request.getSeat());
                rideRequest.setCreatedAt(ZonedDateTime.now());
                rideRequest.setUpdatedAt(ZonedDateTime.now());
                rideRequest.setStartLocation(request.getStartLocation());
                rideRequest.setEndLocation(request.getEndLocation());

                GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
                //Create start coordinate
                Coordinate startLocationCoordinate = new Coordinate(request.getStartLocationLongitude(),
                        request.getStartLocationLatitude());
                Point startLoacationPoint = geometryFactory.createPoint(startLocationCoordinate);
                rideRequest.setStartLocationCoordinates(startLoacationPoint);

                //Create end coordinate
                Coordinate endLocationCoordinate = new Coordinate(request.getEndLocationLongitude(),
                        request.getEndLocationLatitude());
                Point endLoacationPoint = geometryFactory
                        .createPoint(endLocationCoordinate);
                rideRequest.setEndLocationCoordinates(endLoacationPoint);

                //Create route
                List<Coordinate> coordinates = request.getRoutes().stream().map(
                        it -> new Coordinate(it.getLongitude(), it.getLatitude())
                ).toList();
                Coordinate[] coordinateArray = coordinates.toArray(new Coordinate[0]);
                LineString route = geometryFactory.createLineString(coordinateArray);
                rideRequest.setRoute(route);

                rideRequest.setStatus(RideRequestStatus.WAIT);
                rideRequestRepository.save(rideRequest);
                List<Long> userRouteSubscriptionIds = routeSubscriptionRepository.findAllByRoute(
                        RouteSubscriptionSearchRequest.builder()
                                .distance(DISTANCE_IN_METERS)
                                .route(route)
                                .build()
                );
                if (userRouteSubscriptionIds != null && !userRouteSubscriptionIds.isEmpty()) {

                    try {
                        notificationService.createNotification(
                                NotificationRequest.builder()
                                        .type(NotificationType.CREATE_RIDE_REQUEST)
                                        .recipientIds(userRouteSubscriptionIds)
                                        .subjectType(NotificationSubjectType.USER)
                                        .targetType(NotificationSubjectType.RIDE_REQUEST)
                                        .targetId(rideRequest.getId())
                                        .subjectId(rideRequest.getUser().getId())
                                        .build()
                        );
                    } catch (IllegalAccessException e) {
                        throw new RuntimeException(e);
                    }

                }
                return rideRequestConverter.toResponse(rideRequest);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        }
    }

    @Override
    public PageResponse<RideRequestResponse> getRideRequests(RideRequestSearchDTO request, int page, int size) {

        if (request.getDistanceInMeters() == null) {
            request.setDistanceInMeters(DISTANCE_IN_METERS);
        }
        PageResponse<RideRequest> rideRequestPageResponse = rideRequestRepository.findWithinDistance(
                request, page, size
        );
        return PageResponse.<RideRequestResponse>builder()
                .totalPage(rideRequestPageResponse.getTotalPage())
                .currentPage(page)
                .pageSize(size)
                .totalElements(rideRequestPageResponse.getTotalElements())
                .data(rideRequestPageResponse.getData().stream().map(
                        rideRequestConverter::toResponse
                ).toList())
                .build();
    }

    @Override
    public void deleteRideRequest(Long id) {
        try {
            rideRequestRepository.deleteById(id);
        } catch (EmptyResultDataAccessException e) {
            throw new AppException(ErrorCode.DELETE_FAIL);
        }
    }
}
