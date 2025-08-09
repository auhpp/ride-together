package com.ride_together.service;

import com.ride_together.dto.request.ReviewRequest;
import com.ride_together.dto.request.ReviewSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.ReviewResponse;

public interface ReviewService {
    ReviewResponse createReview(ReviewRequest reviewRequest) throws IllegalAccessException;

    PageResponse<ReviewResponse> getReviews(ReviewSearchRequest request, int page, int size);
}
