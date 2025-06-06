package com.ride_together.web.rest;

import com.ride_together.dto.request.RidePostRequest;
import com.ride_together.dto.request.RidePostSearchRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RidePostResponse;
import com.ride_together.service.RidePostService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ride_post")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RidePostResource {

    RidePostService ridePostService;

    @PostMapping
    public ResponseEntity<RidePostResponse> createRidePost(@RequestBody RidePostRequest ridePostRequest)
            throws IllegalAccessException {
        RidePostResponse response = ridePostService.createRidePost(ridePostRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<RidePostResponse>>
    findRidePost(RidePostSearchRequest ridePostRequest,
                 @RequestParam(value = "page", required = false, defaultValue = "1") int page,
                 @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<RidePostResponse> response = ridePostService.findRidePost(ridePostRequest,
                page, size);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRidePost(@PathVariable("id") Long id) {
        ridePostService.deleteRidePost(id);
        return ResponseEntity.status(HttpStatus.OK).build();
    }
}
