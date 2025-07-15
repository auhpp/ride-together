package com.ride_together.web.rest;

import com.ride_together.dto.request.RouteSubscriptionRequest;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.dto.response.RouteSubscriptionResponse;
import com.ride_together.service.RouteSubscriptionService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/route_subscription")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class RouteSubscriptionResource {
    RouteSubscriptionService routeSubscriptionService;

    @PostMapping
    public ResponseEntity<RouteSubscriptionResponse> createRouteSubscription(
            @RequestBody RouteSubscriptionRequest request)
            throws IllegalAccessException {
        RouteSubscriptionResponse response = routeSubscriptionService.createRouteSubscription(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<PageResponse<RouteSubscriptionResponse>>
    getRouteSubscriptions(
            @RequestParam(value = "page", required = false, defaultValue = "1") int page,
            @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<RouteSubscriptionResponse> response = routeSubscriptionService.getRouteSubscriptions(
                page, size);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRouteSubscription(@PathVariable("id") Long id) {
        routeSubscriptionService.deleteRouteSubscription(id);
        return ResponseEntity.status(HttpStatus.OK).build();
    }

}
