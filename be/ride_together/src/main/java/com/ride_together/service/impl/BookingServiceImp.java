package com.ride_together.service.impl;

import com.ride_together.converter.BookingConverter;
import com.ride_together.dto.request.BookingRequest;
import com.ride_together.dto.response.BookingResponse;
import com.ride_together.entity.Booking;
import com.ride_together.entity.RidePost;
import com.ride_together.entity.Users;
import com.ride_together.enums.BookingStatus;
import com.ride_together.enums.RidePostStatus;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.BookingRepository;
import com.ride_together.repository.RidePostRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.BookingService;
import com.ride_together.util.SecurityUtil;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingServiceImp implements BookingService {
    BookingRepository bookingRepository;
    RidePostRepository ridePostRepository;
    UserRepository userRepository;
    BookingConverter bookingConverter;

    @Override
    @Transactional
    public BookingResponse createBooking(BookingRequest bookingRequest) {
        if (bookingRequest.getBookingId() != null) {
            Booking booking = bookingRepository.findById(bookingRequest.getBookingId()).orElseThrow(
                    () -> new AppException(ErrorCode.BOOKING_NOT_EXISTED)
            );
            RidePost ridePost = ridePostRepository.findById(bookingRequest.getRidePostId()).orElseThrow(
                    () -> new AppException(ErrorCode.RIDE_POST_NOT_EXISTED)
            );
            booking.setUpdatedAt(ZonedDateTime.now());
            String email = SecurityUtil.getCurrentUserLogin();
            boolean isOwner = email.equals(ridePost.getVehicle().getUser().getEmail());
            if (isOwner) {
                if (bookingRequest.getStatus().equals(BookingStatus.CONFIRM.name()) &&
                        booking.getStatus().equals(BookingStatus.WAIT)
                ) {
                    if (getSeatAvailable(ridePost) > 0) {
                        booking.setStatus(BookingStatus.CONFIRM);
                    }
                } else if (bookingRequest.getStatus().equals(BookingStatus.CANCEL.name())
                        && booking.getStatus().equals(BookingStatus.WAIT)
                ) {
                    bookingRepository.delete(booking);
                    return bookingConverter.toResponse(booking);
                }
            } else {
                if (bookingRequest.getStatus().equals(BookingStatus.COMPLETE.name())
                        && booking.getStatus().equals(BookingStatus.CONFIRM)) {
                    booking.setStatus(BookingStatus.COMPLETE);
                } else if (bookingRequest.getStatus().equals(BookingStatus.CANCEL.name())
                        && booking.getStatus().equals(BookingStatus.WAIT)) {
                    bookingRepository.delete(booking);
                    return bookingConverter.toResponse(booking);
                }
            }
            bookingRepository.save(booking);
            return bookingConverter.toResponse(booking);
        } else {
            RidePost ridePost = ridePostRepository.findById(bookingRequest.getRidePostId()).orElseThrow(
                    () -> new AppException(ErrorCode.RIDE_POST_NOT_EXISTED)
            );
            if (!ridePost.getStatus().equals(RidePostStatus.OPEN)) {
                throw new AppException(ErrorCode.RIDE_POST_NOT_OPEN);
            }
            Users member = userRepository.findById(bookingRequest.getMemberId()).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            boolean memberExisted = ridePost.getBookings().stream().anyMatch(
                    it -> it.getUser().getId().equals(member.getId())
            );
            if (memberExisted) throw new AppException(ErrorCode.BOOKING_ALREADY);
            int seatAvailable = getSeatAvailable(ridePost);
            if (seatAvailable < bookingRequest.getSeat()
                    || bookingRequest.getSeat() == 0) {
                throw new AppException(ErrorCode.SEAT_NOT_AVAILABLE);
            }
            if (seatAvailable == bookingRequest.getSeat()) {
                ridePost.setStatus(RidePostStatus.IN_PROGRESS);
                ridePostRepository.save(ridePost);
            }
            Booking booking = new Booking();
            booking.setCreatedAt(ZonedDateTime.now());
            booking.setUpdatedAt(ZonedDateTime.now());
            booking.setUser(member);
            booking.setRidePost(ridePost);
            booking.setSeat(bookingRequest.getSeat());
            booking.setStatus(BookingStatus.WAIT);
            bookingRepository.save(booking);
            return bookingConverter.toResponse(booking);
        }
    }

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
