package com.ride_together.web.rest;

import com.ride_together.dto.request.BookingRequest;
import com.ride_together.dto.request.BookingSearchRequest;
import com.ride_together.dto.response.BookingResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.service.BookingService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/booking")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BookingResource {
    BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(
            @RequestBody BookingRequest bookingRequest) throws IllegalAccessException {
        BookingResponse response = bookingService.createBooking(bookingRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<BookingResponse>>
    findRidePost(BookingSearchRequest bookingSearchRequest,
                 @RequestParam(value = "page", required = false, defaultValue = "1") int page,
                 @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<BookingResponse> response = bookingService.findBooking(bookingSearchRequest,
                page, size);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

}
