package com.ride_together.service.impl;

import com.ride_together.converter.ReviewConverter;
import com.ride_together.dto.request.NotificationRequest;
import com.ride_together.dto.request.ReviewRequest;
import com.ride_together.dto.request.ReviewSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.ReviewResponse;
import com.ride_together.entity.Booking;
import com.ride_together.entity.Review;
import com.ride_together.entity.Users;
import com.ride_together.enums.NotificationSubjectType;
import com.ride_together.enums.NotificationType;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.BookingRepository;
import com.ride_together.repository.ReviewRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.NotificationService;
import com.ride_together.service.ReviewService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewServiceImpl implements ReviewService {
    ReviewRepository reviewRepository;
    UserRepository userRepository;
    ReviewConverter reviewConverter;
    NotificationService notificationService;
    BookingRepository bookingRepository;

    @Override
    @Transactional
    public ReviewResponse createReview(ReviewRequest reviewRequest) throws IllegalAccessException {
        if (reviewRequest.getId() == null) {
            if (ValidationUtils.params(reviewRequest, List.of("id", "comment"))) {
                Review review = new Review();
                Booking booking = bookingRepository.findById(reviewRequest.getBookingId()).orElseThrow(
                        () -> new AppException(ErrorCode.BOOKING_NOT_EXISTED)
                );
                String email = SecurityUtil.getCurrentUserLogin();
                Users user = userRepository.findByEmail(email).orElseThrow(
                        () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                );

                //Check if the customer has a reservation
                boolean valid = Objects.equals(booking.getUser().getId(), user.getId());
                if (!valid) {
                    throw new AppException(ErrorCode.USER_NOT_BOOKING);
                }
                review.setBooking(booking);
                if (StringUtil.validate(reviewRequest.getComment()))
                    review.setComment(reviewRequest.getComment());
                review.setRating(reviewRequest.getRating());
                review.setCreatedAt(ZonedDateTime.now());
                reviewRepository.save(review);
                //Create notification
                Users ownerRidePost = booking.getRidePost().getVehicle().getUser();
                notificationService.createNotification(NotificationRequest.builder()
                        .type(NotificationType.REVIEW)
                        .recipientIds(List.of(ownerRidePost.getId()))
                        .subjectId(user.getId())
                        .subjectType(NotificationSubjectType.USER)
                        .targetId(ownerRidePost.getId())
                        .targetType(NotificationSubjectType.USER)
                        .build());
                return reviewConverter.toResponse(review);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        } else {
            return null;
        }
    }

    @Override
    public PageResponse<ReviewResponse> getReviews(ReviewSearchRequest request, int page, int size) {
        Pageable pageable = PageRequest.of(page - 1, size);
        if (request.getUserId() != null) {
            Page<Review> reviews = reviewRepository.findByRidePostUserId(request.getUserId(), pageable);
            return PageResponse.<ReviewResponse>builder()
                    .totalPage(reviews.getTotalPages())
                    .pageSize(size)
                    .totalElements(reviews.getTotalElements())
                    .currentPage(page)
                    .data(
                            reviews.stream().map(
                                    reviewConverter::toResponse
                            ).toList()
                    )
                    .build();
        } else if (request.getRidePostId() != null) {
            Page<Review> reviews = reviewRepository.findByRidePostId(request.getRidePostId(), pageable);
            return PageResponse.<ReviewResponse>builder()
                    .totalPage(reviews.getTotalPages())
                    .pageSize(size)
                    .totalElements(reviews.getTotalElements())
                    .currentPage(page)
                    .data(
                            reviews.stream().map(
                                    reviewConverter::toResponse
                            ).toList()
                    )
                    .build();
        } else {
            throw new AppException(ErrorCode.PARAMS_NOT_VALID);
        }
    }
}
