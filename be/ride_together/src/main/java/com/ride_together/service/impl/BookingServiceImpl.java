package com.ride_together.service.impl;

import com.ride_together.converter.BookingConverter;
import com.ride_together.dto.request.BookingRequest;
import com.ride_together.dto.request.BookingSearchRequest;
import com.ride_together.dto.request.NotificationRequest;
import com.ride_together.dto.response.BookingResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.Booking;
import com.ride_together.entity.RidePost;
import com.ride_together.entity.Users;
import com.ride_together.enums.BookingStatus;
import com.ride_together.enums.NotificationSubjectType;
import com.ride_together.enums.NotificationType;
import com.ride_together.enums.RidePostStatus;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.BookingRepository;
import com.ride_together.repository.RidePostRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.repository.specification.BaseSpecification;
import com.ride_together.repository.specification.SearchCriteria;
import com.ride_together.service.BookingService;
import com.ride_together.service.NotificationService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingServiceImpl implements BookingService {
    BookingRepository bookingRepository;
    RidePostRepository ridePostRepository;
    UserRepository userRepository;
    BookingConverter bookingConverter;
    NotificationService notificationService;
    SimpMessageSendingOperations simpMessageSendingOperations;

    @Override
    @Transactional
    public BookingResponse createBooking(BookingRequest bookingRequest) throws IllegalAccessException {
        if (bookingRequest.getBookingId() != null) {
            Booking booking = bookingRepository.findById(bookingRequest.getBookingId()).orElseThrow(
                    () -> new AppException(ErrorCode.BOOKING_NOT_EXISTED)
            );
            RidePost ridePost = booking.getRidePost();
            booking.setUpdatedAt(ZonedDateTime.now());
            String email = SecurityUtil.getCurrentUserLogin();
            boolean isOwner = email.equals(ridePost.getVehicle().getUser().getEmail());
            if (isOwner) {
                if (bookingRequest.getStatus().equals(BookingStatus.CONFIRM.name()) &&
                        booking.getStatus().equals(BookingStatus.WAIT)
                ) {
                    int seatAvailable = getSeatAvailable(ridePost);
                    if (seatAvailable > 0
                            && bookingRequest.getSeat() <= seatAvailable) {
                        booking.setStatus(BookingStatus.CONFIRM);
                        notificationService.createNotification(NotificationRequest.builder()
                                .type(NotificationType.CONFIRM_BOOKING)
                                .recipientIds(List.of(booking.getUser().getId()))
                                .subjectId(ridePost.getVehicle().getUser().getId())
                                .subjectType(NotificationSubjectType.USER)
                                .targetId(booking.getId())
                                .targetType(NotificationSubjectType.BOOKING)
                                .build());
                    } else {
                        throw new AppException(ErrorCode.SEAT_NOT_AVAILABLE);
                    }
                } else if (bookingRequest.getStatus().equals(BookingStatus.CANCEL.name())) {
                    bookingRepository.delete(booking);
                    notificationService.createNotification(NotificationRequest.builder()
                            .type(NotificationType.CANCEL_BOOKING)
                            .recipientIds(List.of(booking.getUser().getId()))
                            .subjectId(ridePost.getVehicle().getUser().getId())
                            .subjectType(NotificationSubjectType.USER)
                            .targetId(ridePost.getId())
                            .targetType(NotificationSubjectType.RIDE_POST)
                            .build());
                    return bookingConverter.toResponse(booking);
                }
            } else {
                if (bookingRequest.getStatus().equals(BookingStatus.COMPLETE.name())
                        && booking.getStatus().equals(BookingStatus.CONFIRM)) {
                    booking.setStatus(BookingStatus.COMPLETE);
                } else if (bookingRequest.getStatus().equals(BookingStatus.CANCEL.name())
                        && booking.getStatus().equals(BookingStatus.WAIT)) {
                    bookingRepository.delete(booking);
                    booking.setStatus(BookingStatus.CANCEL);
                    simpMessageSendingOperations.convertAndSend(
                            "/topic/booking/" + ridePost.getVehicle().getUser().getEmail(),
                            bookingConverter.toResponse(booking)
                    );
                    return bookingConverter.toResponse(booking);
                }
            }
            bookingRepository.save(booking);
            return bookingConverter.toResponse(booking);
        } else {
            RidePost ridePost = ridePostRepository.findById(bookingRequest.getRidePostId()).orElseThrow(
                    () -> new AppException(ErrorCode.RIDE_POST_NOT_EXISTED)
            );
            //Check if ride pót status is OPEN
            if (!ridePost.getStatus().equals(RidePostStatus.OPEN)) {
                throw new AppException(ErrorCode.RIDE_POST_NOT_OPEN);
            }

            //Check if the customer has a reservation
            Users member = userRepository.findById(bookingRequest.getMemberId()).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            boolean memberExisted = ridePost.getBookings().stream().anyMatch(
                    it -> it.getUser().getId().equals(member.getId())
            );
            if (memberExisted) throw new AppException(ErrorCode.BOOKING_ALREADY);

            //Check if ride post seats are available
            int seatAvailable = getSeatAvailable(ridePost);
            if (seatAvailable < bookingRequest.getSeat()
                    || bookingRequest.getSeat() == 0 || seatAvailable == 0) {
                throw new AppException(ErrorCode.SEAT_NOT_AVAILABLE);
            }

            Booking booking = new Booking();
            booking.setCreatedAt(ZonedDateTime.now());
            booking.setUpdatedAt(ZonedDateTime.now());
            booking.setUser(member);
            booking.setRidePost(ridePost);
            booking.setSeat(bookingRequest.getSeat());
            booking.setStatus(BookingStatus.WAIT);
            bookingRepository.save(booking);

            //Create notification
            notificationService.createNotification(NotificationRequest.builder()
                    .type(NotificationType.WAIT_BOOKING)
                    .recipientIds(List.of(ridePost.getVehicle().getUser().getId()))
                    .subjectId(member.getId())
                    .subjectType(NotificationSubjectType.USER)
                    .targetId(ridePost.getId())
                    .targetType(NotificationSubjectType.RIDE_POST)
                    .build());
            simpMessageSendingOperations.convertAndSend(
                    "/topic/booking/" + ridePost.getVehicle().getUser().getEmail(),
                    bookingConverter.toResponse(booking)
            );
            return bookingConverter.toResponse(booking);
        }
    }

    @Override
    public PageResponse<BookingResponse> findBooking(BookingSearchRequest bookingSearchRequest,
                                                     int page, int size) {
        Specification<Booking> spec = Specification.where(
                (root, query, criteriaBuilder) ->
                        criteriaBuilder.conjunction());
        if (StringUtil.validate(bookingSearchRequest.getStatus())) {
            BaseSpecification<Booking> specStatus = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("status")
                            .value(bookingSearchRequest.getStatus())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specStatus);
        }
        if (bookingSearchRequest.getCustomerId() != null) {
            BaseSpecification<Booking> specCustomerId = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("id")
                            .nameObject("user")
                            .value(bookingSearchRequest.getCustomerId())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specCustomerId);
        }
        if (bookingSearchRequest.getId() != null) {
            BaseSpecification<Booking> specId = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("id")
                            .value(bookingSearchRequest.getId())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specId);
        }
        if (bookingSearchRequest.getRidePostId() != null) {
            BaseSpecification<Booking> specRidePostId = new BaseSpecification<>(
                    SearchCriteria.builder()
                            .key("id")
                            .nameObject("ridePost")
                            .value(bookingSearchRequest.getRidePostId())
                            .operation("=")
                            .build()
            );
            spec = spec.and(specRidePostId);
        }
        Pageable pageable = PageRequest.of(page - 1, size,
                Sort.by("createdAt").descending());
        Page<Booking> bookings = bookingRepository.findAll(spec, pageable);
        return PageResponse.<BookingResponse>builder()
                .currentPage(page)
                .totalElements(bookings.getTotalElements())
                .totalPage(bookings.getTotalPages())
                .pageSize(bookings.getSize())
                .data(
                        bookings.stream().map(
                                bookingConverter::toResponse
                        ).toList()
                )
                .build();
    }

    @Override
    public int getSeatAvailable(RidePost ridePost) {
        int seat = ridePost.getSeat();
        Integer member = 0;
        if (ridePost.getBookings() != null && !ridePost.getBookings().isEmpty()) {
            List<Booking> bookings = ridePost.getBookings().stream().filter(
                    it -> it.getStatus().equals(BookingStatus.CONFIRM)
            ).toList();
            member = bookings.stream().reduce(
                    0, (acc, res) -> acc + res.getSeat(), Integer::sum
            );
        }
        return seat - member;
    }
}
