package com.ride_together.web.rest;

import com.ride_together.dto.request.RideDriverPostRequest;
import com.ride_together.dto.request.RideDriverPostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RideDriverPostResponse;
import com.ride_together.service.RideDriverPostService;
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
public class RideDriverPostResource {
    RideDriverPostService rideDriverPostService;

    @PostMapping
    public ResponseEntity<RideDriverPostResponse> createRideRequest(@RequestBody RideDriverPostRequest request)
            throws IllegalAccessException {
        RideDriverPostResponse response = rideDriverPostService.createRideRequest(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<RideDriverPostResponse>>
    findRidePost(RideDriverPostSearchRequest request,
                 @RequestParam(value = "page", required = false, defaultValue = "1") int page,
                 @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<RideDriverPostResponse> response = rideDriverPostService.getRideRequests(request,
                page, size);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRideRequest(@PathVariable("id") Long id) {
        rideDriverPostService.deleteRideRequest(id);
        return ResponseEntity.status(HttpStatus.OK).build();
    }
}
