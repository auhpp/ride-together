package com.ride_together.service.impl;

import com.ride_together.converter.RidePostConverter;
import com.ride_together.dto.request.NotificationRequest;
import com.ride_together.dto.request.RidePostRequest;
import com.ride_together.dto.request.RidePostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RidePostResponse;
import com.ride_together.entity.Booking;
import com.ride_together.entity.RidePost;
import com.ride_together.entity.Users;
import com.ride_together.enums.*;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.BookingRepository;
import com.ride_together.repository.RidePostRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.repository.VehicleRepository;
import com.ride_together.service.NotificationService;
import com.ride_together.service.RidePostService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.locationtech.jts.geom.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RidePostServiceImpl implements RidePostService {
    RidePostRepository ridePostRepository;
    VehicleRepository vehicleRepository;
    RidePostConverter ridePostConverter;
    NotificationService notificationService;
    UserRepository userRepository;
    BookingRepository bookingRepository;
    Double DISTANCE_IN_METERS = 20000.0;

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
            //Update price
            if (StringUtil.validate(ridePostRequest.getPriceType())) {
                if (ridePostRequest.getPriceType().equals(PriceType.NEGOTIATED.name())) {
                    ridePost.setPriceType(PriceType.NEGOTIATED);
                    ridePost.setPrice(ridePost.getPrice());
                } else if (ridePostRequest.getPriceType().equals(PriceType.FIXED_TRIP.name())) {
                    ridePost.setPriceType(PriceType.FIXED_TRIP);
                } else {
                    ridePost.setPriceType(PriceType.PER_KILOMETER);
                }
            }
            if (ridePostRequest.getPrice() != null) {
                ridePost.setPrice(ridePost.getPrice());
            }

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

            //Update status
            if (StringUtil.validate(ridePostRequest.getStatus())) {
                if (ridePostRequest.getStatus().equals(RidePostStatus.COMPLETED.name())) {
                    ridePost.setStatus(RidePostStatus.COMPLETED);
                } else if (ridePostRequest.getStatus().equals(RidePostStatus.CANCELLED.name())) {
                    String email = SecurityUtil.getCurrentUserLogin();
                    Users user = userRepository.findByEmail(email).orElseThrow(
                            () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                    );
                    if (user.getRole().getName().equals(PredefinedRole.ADMIN_ROLE.getName())) {
                        ridePost.setCanceler(Canceler.ADMIN);
                    } else {
                        ridePost.setCanceler(Canceler.OWNER);
                    }
                    ridePost.setStatus(RidePostStatus.CANCELLED);
                    deleteWaitBooking(ridePost);
                } else if (ridePostRequest.getStatus().equals(RidePostStatus.IN_PROGRESS.name())) {
                    ridePost.setStatus(RidePostStatus.IN_PROGRESS);
                    deleteWaitBooking(ridePost);
                }
            }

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
            }
            if (ridePostRequest.getRoutes() != null && !ridePostRequest.getRoutes().isEmpty()) {
                //Create route
                List<Coordinate> coordinates = ridePostRequest.getRoutes().stream().map(
                        it -> new Coordinate(it.getLongitude(), it.getLatitude())
                ).toList();
                GeometryFactory geometryFactory = new GeometryFactory();
                Coordinate[] coordinateArray = coordinates.toArray(new Coordinate[0]);
                LineString route = geometryFactory.createLineString(coordinateArray);
                ridePost.setRoute(route);
            }

            ridePost.setUpdatedAt(ZonedDateTime.now());
            ridePostRepository.save(ridePost);
            //create notification
            if (ridePost.getBookings() != null && !ridePost.getBookings().isEmpty()) {
                notificationService.createNotification(NotificationRequest.builder()
                        .type(NotificationType.UPDATE_RIDE_POST)
                        .recipientIds(ridePost.getBookings().stream().map(
                                it -> it.getUser().getId()
                        ).toList())
                        .subjectId(ridePost.getVehicle().getUser().getId())
                        .subjectType(NotificationSubjectType.USER)
                        .targetId(ridePost.getId())
                        .targetType(NotificationSubjectType.RIDE_POST)
                        .build());
            }
            return ridePostConverter.toResponse(ridePost);
        } else {
            //Create ride post
            RidePost ridePost = new RidePost();
            if (ValidationUtils.params(ridePostRequest, List.of("id", "note", "price"))) {
                ridePost.setNote(ridePostRequest.getNote());
                ridePost.setDepartureDate(ridePostRequest.getDepartureDate());
                ridePost.setDepartureTime(ridePostRequest.getDepartureTime());

                if (ridePostRequest.getPriceType().equals(PriceType.NEGOTIATED.name())) {
                    ridePost.setPriceType(PriceType.NEGOTIATED);
                } else if (ridePostRequest.getPriceType().equals(PriceType.FIXED_TRIP.name())) {
                    ridePost.setPriceType(PriceType.FIXED_TRIP);
                    if (ridePostRequest.getPrice() != null) {
                        ridePost.setPrice(ridePostRequest.getPrice());
                    }
                } else {
                    if (ridePostRequest.getPrice() != null) {
                        ridePost.setPrice(ridePostRequest.getPrice());
                    }
                    ridePost.setPriceType(PriceType.PER_KILOMETER);
                }

                ridePost.setSeat(ridePostRequest.getSeat());
                ridePost.setCreatedAt(ZonedDateTime.now());
                ridePost.setUpdatedAt(ZonedDateTime.now());
                ridePost.setStartLocation(ridePostRequest.getStartLocation());
                ridePost.setEndLocation(ridePostRequest.getEndLocation());
                ridePost.setVehicle(vehicleRepository.findById(
                        ridePostRequest.getVehicleId()
                ).orElseThrow(() -> new AppException(ErrorCode.VEHICLE_NOT_EXISTED)));

                GeometryFactory geometryFactory = new GeometryFactory();
                //Create start coordinate
                Coordinate startLocationCoordinate = new Coordinate(ridePostRequest.getStartLocationLongitude(),
                        ridePostRequest.getStartLocationLatitude());
                Point startLoacationPoint = geometryFactory.createPoint(startLocationCoordinate);
                ridePost.setStartLocationCoordinates(startLoacationPoint);

                //Create end coordinate
                Coordinate endLocationCoordinate = new Coordinate(ridePostRequest.getEndLocationLongitude(),
                        ridePostRequest.getEndLocationLatitude());
                Point endLoacationPoint = geometryFactory
                        .createPoint(endLocationCoordinate);
                ridePost.setEndLocationCoordinates(endLoacationPoint);

                //Create route
                List<Coordinate> coordinates = ridePostRequest.getRoutes().stream().map(
                        it -> new Coordinate(it.getLongitude(), it.getLatitude())
                ).toList();
                Coordinate[] coordinateArray = coordinates.toArray(new Coordinate[0]);
                LineString route = geometryFactory.createLineString(coordinateArray);
                ridePost.setRoute(route);

                ridePost.setStatus(RidePostStatus.OPEN);
                ridePostRepository.save(ridePost);
                return ridePostConverter.toResponse(ridePost);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        }
    }

    public void deleteWaitBooking(RidePost ridePost) {
        List<Booking> bookings = ridePost.getBookings();
        if (bookings != null && !bookings.isEmpty()) {
            bookings.forEach(
                    it -> {
                        if (it.getStatus().equals(BookingStatus.WAIT)) {
                            it.setStatus(BookingStatus.CANCEL);
                            it.setCanceler(Canceler.OWNER);
                            bookingRepository.save(it);
                            try {
                                notificationService.createNotification(NotificationRequest.builder()
                                        .type(NotificationType.CANCEL_BOOKING)
                                        .recipientIds(List.of(it.getUser().getId()))
                                        .subjectId(ridePost.getVehicle().getUser().getId())
                                        .subjectType(NotificationSubjectType.USER)
                                        .targetId(it.getId())
                                        .targetType(NotificationSubjectType.RIDE_POST)
                                        .build());
                            } catch (IllegalAccessException e) {
                                throw new AppException(ErrorCode.BOOKING_NOT_EXISTED);
                            }
                        }
                    }
            );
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

    @Override
    @Transactional
    public void deleteRidePost(Long id) {
        RidePost ridePost = ridePostRepository.findById(id).orElseThrow(
                () -> new AppException(ErrorCode.RIDE_POST_NOT_EXISTED)
        );
        if (ridePost.getBookings() == null || ridePost.getBookings().isEmpty()) {
            ridePostRepository.delete(ridePost);
        } else {
            boolean valid = ridePost.getBookings().stream().allMatch(
                    it -> (it.getStatus().equals(BookingStatus.WAIT) ||
                            it.getStatus().equals(BookingStatus.CANCEL))
            );
            if (valid) {
                bookingRepository.deleteAll(ridePost.getBookings());
                ridePostRepository.delete(ridePost);
            } else
                throw new AppException(ErrorCode.DELETE_FAIL);
        }
    }
}
