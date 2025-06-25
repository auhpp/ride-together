package com.ride_together.service;

import com.ride_together.dto.request.BookingRequest;
import com.ride_together.dto.request.BookingSearchRequest;
import com.ride_together.dto.response.BookingResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.RidePost;

public interface BookingService {
    BookingResponse createBooking(BookingRequest bookingRequest) throws IllegalAccessException;

    PageResponse<BookingResponse> findBooking(BookingSearchRequest bookingSearchRequest,
                                              int page, int size);

    int getSeatAvailable(RidePost ridePost);
}
