package com.ride_together.web.rest;

import com.ride_together.dto.request.ReviewRequest;
import com.ride_together.dto.request.ReviewSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.ReviewResponse;
import com.ride_together.service.ReviewService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/review")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ReviewResource {
    ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ReviewResponse> createReview(
            @RequestBody ReviewRequest reviewRequest) throws IllegalAccessException {
        ReviewResponse response = reviewService.createReview(reviewRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<ReviewResponse>>
    getReviews(ReviewSearchRequest request,
               @RequestParam(value = "page", required = false, defaultValue = "1") int page,
               @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<ReviewResponse> response = reviewService.getReviews(request, page, size);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }
}
