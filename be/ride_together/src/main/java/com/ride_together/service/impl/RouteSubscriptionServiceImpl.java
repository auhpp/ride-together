package com.ride_together.service.impl;

import com.ride_together.converter.RouteSubscriptionConverter;
import com.ride_together.dto.request.RouteSubscriptionRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RouteSubscriptionResponse;
import com.ride_together.entity.RouteSubscription;
import com.ride_together.entity.Users;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.RouteSubscriptionRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.RouteSubscriptionService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.locationtech.jts.geom.Coordinate;
import org.locationtech.jts.geom.GeometryFactory;
import org.locationtech.jts.geom.Point;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.ZonedDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RouteSubscriptionServiceImpl implements RouteSubscriptionService {

    RouteSubscriptionRepository routeSubscriptionRepository;
    RouteSubscriptionConverter routeSubscriptionConverter;
    UserRepository userRepository;

    @Override
    public RouteSubscriptionResponse createRouteSubscription(RouteSubscriptionRequest request) throws IllegalAccessException {
        if (request.getId() != null) {
            //Update route subscription
            RouteSubscription routeSubscription = routeSubscriptionRepository.
                    findById(request.getId()).orElseThrow(
                            () -> new AppException(ErrorCode.ROUTE_SUBSCRIPTION_NOT_EXISTED)
                    );
            if (StringUtil.validate(request.getStartLocation()))
                routeSubscription.setStartLocation(request.getStartLocation());
            if (StringUtil.validate(request.getEndLocation()))
                routeSubscription.setEndLocation(request.getEndLocation());

            //Update start coordinates
            if (request.getStartLocationLongitude() != null
                    && request.getStartLocationLatitude() != null) {
                Coordinate startLocationCoordinate = new Coordinate(
                        request.getStartLocationLongitude(),
                        request.getStartLocationLatitude());
                GeometryFactory startLocationGeometryFactory = new GeometryFactory();
                Point startLoacationPoint = startLocationGeometryFactory.createPoint(startLocationCoordinate);
                startLoacationPoint.setSRID(4326);

                routeSubscription.setStartLocationCoordinates(startLoacationPoint);
            }
//            //Update end coordinates
            if (request.getEndLocationLongitude() != null
                    && request.getEndLocationLatitude() != null) {
                Coordinate endLocationCoordinate = new Coordinate(
                        request.getEndLocationLongitude(),
                        request.getEndLocationLatitude());
                GeometryFactory endLocationGeometryFactory = new GeometryFactory();
                Point endLoacationPoint = endLocationGeometryFactory
                        .createPoint(endLocationCoordinate);
                endLoacationPoint.setSRID(4326);
                routeSubscription.setEndLocationCoordinates(endLoacationPoint);
            }

            routeSubscription.setUpdatedAt(ZonedDateTime.now());
            routeSubscriptionRepository.save(routeSubscription);
            return routeSubscriptionConverter.toResponse(routeSubscription);
        } else {
            //Create route subscription
            RouteSubscription routeSubscription = new RouteSubscription();

            if (ValidationUtils.params(request, List.of("id"))) {
                String email = SecurityUtil.getCurrentUserLogin();
                Users user = userRepository.findByEmail(email).orElseThrow(
                        () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                );
                routeSubscription.setUser(user);

                routeSubscription.setCreatedAt(ZonedDateTime.now());
                routeSubscription.setUpdatedAt(ZonedDateTime.now());
                routeSubscription.setStartLocation(request.getStartLocation());
                routeSubscription.setEndLocation(request.getEndLocation());

                GeometryFactory geometryFactory = new GeometryFactory();
                //Create start coordinate
                Coordinate startLocationCoordinate = new Coordinate(request.getStartLocationLongitude(),
                        request.getStartLocationLatitude());
                Point startLoacationPoint = geometryFactory.createPoint(startLocationCoordinate);
                routeSubscription.setStartLocationCoordinates(startLoacationPoint);

                //Create end coordinate
                Coordinate endLocationCoordinate = new Coordinate(request.getEndLocationLongitude(),
                        request.getEndLocationLatitude());
                Point endLoacationPoint = geometryFactory
                        .createPoint(endLocationCoordinate);
                routeSubscription.setEndLocationCoordinates(endLoacationPoint);

                routeSubscriptionRepository.save(routeSubscription);
                return routeSubscriptionConverter.toResponse(routeSubscription);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        }
    }

    @Override
    public PageResponse<RouteSubscriptionResponse> getRouteSubscriptions(int page, int size) {
        String email = SecurityUtil.getCurrentUserLogin();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<RouteSubscription> routeSubscriptions = routeSubscriptionRepository.findByUserId(user.getId(),
                pageable
        );
        return PageResponse.<RouteSubscriptionResponse>builder()
                .totalPage(routeSubscriptions.getTotalPages())
                .currentPage(page)
                .pageSize(size)
                .totalElements(routeSubscriptions.getTotalElements())
                .data(routeSubscriptions.getContent().stream().map(
                        routeSubscriptionConverter::toResponse
                ).toList())
                .build();
    }

    @Override
    public void deleteRouteSubscription(Long id) {
        try {
            routeSubscriptionRepository.deleteById(id);
        } catch (EmptyResultDataAccessException e) {
            throw new AppException(ErrorCode.DELETE_FAIL);
        }
    }
}
