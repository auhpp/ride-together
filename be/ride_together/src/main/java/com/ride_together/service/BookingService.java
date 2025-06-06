package com.ride_together.service;

import com.ride_together.dto.request.BookingRequest;
import com.ride_together.dto.response.BookingResponse;

public interface BookingService {
    BookingResponse createBooking(BookingRequest bookingRequest);
}
