package com.ride_together.web.rest;

import com.ride_together.dto.request.RideRequestDTO;
import com.ride_together.dto.request.RideRequestSearchDTO;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RideRequestResponse;
import com.ride_together.service.RideRequestService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ride_request")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RideRequestResource {
    RideRequestService rideRequestService;

    @PostMapping
    public ResponseEntity<RideRequestResponse> createRideRequest(@RequestBody RideRequestDTO request)
            throws IllegalAccessException {
        RideRequestResponse response = rideRequestService.createRideRequest(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<RideRequestResponse>>
    findRidePost(RideRequestSearchDTO request,
                 @RequestParam(value = "page", required = false, defaultValue = "1") int page,
                 @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<RideRequestResponse> response = rideRequestService.getRideRequests(request,
                page, size);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRideRequest(@PathVariable("id") Long id) {
        rideRequestService.deleteRideRequest(id);
        return ResponseEntity.status(HttpStatus.OK).build();
    }
}
