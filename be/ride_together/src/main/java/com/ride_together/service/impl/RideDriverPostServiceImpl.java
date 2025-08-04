package com.ride_together.service.impl;

import com.ride_together.converter.RideDriverPostConverter;
import com.ride_together.dto.request.NotificationRequest;
import com.ride_together.dto.request.RideDriverPostRequest;
import com.ride_together.dto.request.RideDriverPostSearchRequest;
import com.ride_together.dto.request.RouteSubscriptionSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RideDriverPostResponse;
import com.ride_together.entity.RideDriverPost;
import com.ride_together.entity.Users;
import com.ride_together.enums.*;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.RideDriverPostRepository;
import com.ride_together.repository.RouteSubscriptionRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.NotificationService;
import com.ride_together.service.RideDriverPostService;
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
public class RideDriverPostServiceImpl implements RideDriverPostService {

    RideDriverPostRepository rideDriverPostRepository;
    RideDriverPostConverter rideDriverPostConverter;
    UserRepository userRepository;
    Double DISTANCE_IN_METERS = 20000.0;
    NotificationService notificationService;
    RouteSubscriptionRepository routeSubscriptionRepository;

    @Override
    @Transactional
    public RideDriverPostResponse createRideRequest(RideDriverPostRequest request) throws IllegalAccessException {
        if (request.getId() != null) {
            //Update ride driver post
            RideDriverPost rideDriverPost = rideDriverPostRepository.findById(request.getId()).orElseThrow(
                    () -> new AppException(ErrorCode.RIDE_REQUEST_NOT_EXISTED)
            );
            if (StringUtil.validate(request.getNote()))
                rideDriverPost.setNote(request.getNote());
            if (request.getDepartureDate() != null)
                rideDriverPost.setDepartureDate(request.getDepartureDate());
            if (request.getSeat() != null)
                rideDriverPost.setSeat(request.getSeat());
            if (StringUtil.validate(request.getStartLocation()))
                rideDriverPost.setStartLocation(request.getStartLocation());
            if (StringUtil.validate(request.getEndLocation()))
                rideDriverPost.setEndLocation(request.getEndLocation());

            //Update status
            if (StringUtil.validate(request.getStatus())) {
                if (request.getStatus().equals(RideRequestStatus.FOUND.name())) {
                    rideDriverPost.setStatus(RideRequestStatus.FOUND);
                } else if (request.getStatus().equals(RideRequestStatus.WAIT.name())) {
                    rideDriverPost.setStatus(RideRequestStatus.WAIT);
                } else if (request.getStatus().equals(RideRequestStatus.CANCEL.name())) {
                    String email = SecurityUtil.getCurrentUserLogin();
                    Users user = userRepository.findByEmail(email).orElseThrow(
                            () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                    );
                    if (user.getRole().getName().equals(PredefinedRole.ADMIN_ROLE.getName())) {
                        rideDriverPost.setCanceler(Canceler.ADMIN);
                    } else {
                        rideDriverPost.setCanceler(Canceler.OWNER);
                    }
                    rideDriverPost.setStatus(RideRequestStatus.CANCEL);
                }
            }

            //Update start coordinates
            if (request.getStartLocationLongitude() != null
                    && request.getStartLocationLatitude() != null) {
                Coordinate startLocationCoordinate = new Coordinate(
                        request.getStartLocationLongitude(),
                        request.getStartLocationLatitude());
                GeometryFactory startLocationGeometryFactory = new GeometryFactory(new PrecisionModel(),
                        4326);
                Point startLoacationPoint = startLocationGeometryFactory.createPoint(startLocationCoordinate);
                startLoacationPoint.setSRID(4326);
                rideDriverPost.setStartLocationCoordinates(startLoacationPoint);
            }
//            //Update end coordinates
            if (request.getEndLocationLongitude() != null
                    && request.getEndLocationLatitude() != null) {
                Coordinate endLocationCoordinate = new Coordinate(
                        request.getEndLocationLongitude(),
                        request.getEndLocationLatitude());
                GeometryFactory endLocationGeometryFactory = new GeometryFactory(new PrecisionModel(),
                        4326);
                Point endLoacationPoint = endLocationGeometryFactory
                        .createPoint(endLocationCoordinate);
                endLoacationPoint.setSRID(4326);
                rideDriverPost.setEndLocationCoordinates(endLoacationPoint);
            }
            if (request.getRoutes() != null && !request.getRoutes().isEmpty()) {
                //Create route
                List<Coordinate> coordinates = request.getRoutes().stream().map(
                        it -> new Coordinate(it.getLongitude(), it.getLatitude())
                ).toList();
                GeometryFactory geometryFactory = new GeometryFactory();
                Coordinate[] coordinateArray = coordinates.toArray(new Coordinate[0]);
                LineString route = geometryFactory.createLineString(coordinateArray);
                rideDriverPost.setRoute(route);
            }

            rideDriverPost.setUpdatedAt(ZonedDateTime.now());
            rideDriverPostRepository.save(rideDriverPost);
            return rideDriverPostConverter.toResponse(rideDriverPost);
        } else {
            //Create ride request
            RideDriverPost rideDriverPost = new RideDriverPost();

            if (ValidationUtils.params(request, List.of("id", "note"))) {
                String email = SecurityUtil.getCurrentUserLogin();
                Users user = userRepository.findByEmail(email).orElseThrow(
                        () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                );
                rideDriverPost.setUser(user);
                rideDriverPost.setNote(request.getNote());
                rideDriverPost.setDepartureDate(request.getDepartureDate());

                rideDriverPost.setSeat(request.getSeat());
                rideDriverPost.setCreatedAt(ZonedDateTime.now());
                rideDriverPost.setUpdatedAt(ZonedDateTime.now());
                rideDriverPost.setStartLocation(request.getStartLocation());
                rideDriverPost.setEndLocation(request.getEndLocation());

                GeometryFactory geometryFactory = new GeometryFactory(new PrecisionModel(), 4326);
                //Create start coordinate
                Coordinate startLocationCoordinate = new Coordinate(request.getStartLocationLongitude(),
                        request.getStartLocationLatitude());
                Point startLoacationPoint = geometryFactory.createPoint(startLocationCoordinate);
                rideDriverPost.setStartLocationCoordinates(startLoacationPoint);

                //Create end coordinate
                Coordinate endLocationCoordinate = new Coordinate(request.getEndLocationLongitude(),
                        request.getEndLocationLatitude());
                Point endLoacationPoint = geometryFactory
                        .createPoint(endLocationCoordinate);
                rideDriverPost.setEndLocationCoordinates(endLoacationPoint);

                //Create route
                List<Coordinate> coordinates = request.getRoutes().stream().map(
                        it -> new Coordinate(it.getLongitude(), it.getLatitude())
                ).toList();
                Coordinate[] coordinateArray = coordinates.toArray(new Coordinate[0]);
                LineString route = geometryFactory.createLineString(coordinateArray);
                rideDriverPost.setRoute(route);

                rideDriverPost.setStatus(RideRequestStatus.WAIT);
                rideDriverPostRepository.save(rideDriverPost);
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
                                        .targetId(rideDriverPost.getId())
                                        .subjectId(rideDriverPost.getUser().getId())
                                        .build()
                        );
                    } catch (IllegalAccessException e) {
                        throw new RuntimeException(e);
                    }

                }
                return rideDriverPostConverter.toResponse(rideDriverPost);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        }
    }

    @Override
    public PageResponse<RideDriverPostResponse> getRideRequests
            (RideDriverPostSearchRequest request, int page, int size) {

        if (request.getDistanceInMeters() == null) {
            request.setDistanceInMeters(DISTANCE_IN_METERS);
        }
        PageResponse<RideDriverPost> rideRequestPageResponse = rideDriverPostRepository.findWithinDistance(
                request, page, size
        );
        return PageResponse.<RideDriverPostResponse>builder()
                .totalPage(rideRequestPageResponse.getTotalPage())
                .currentPage(page)
                .pageSize(size)
                .totalElements(rideRequestPageResponse.getTotalElements())
                .data(rideRequestPageResponse.getData().stream().map(
                        rideDriverPostConverter::toResponse
                ).toList())
                .build();
    }

    @Override
    public void deleteRideRequest(Long id) {
        try {
            rideDriverPostRepository.deleteById(id);
        } catch (EmptyResultDataAccessException e) {
            throw new AppException(ErrorCode.DELETE_FAIL);
        }
    }
}
