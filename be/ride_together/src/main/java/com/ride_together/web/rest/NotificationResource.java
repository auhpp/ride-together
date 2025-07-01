package com.ride_together.web.rest;

import com.ride_together.dto.response.NotificationResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.service.NotificationService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/notification")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NotificationResource {
    NotificationService notificationService;

    @GetMapping
    public ResponseEntity<PageResponse<NotificationResponse>> getNotifications(
            @RequestParam(value = "page", required = false, defaultValue = "1") int page,
            @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<NotificationResponse> res = notificationService.getNotifications(
                page, size
        );
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }

    @PostMapping("/seen/{id}")
    public ResponseEntity<NotificationResponse> seenNotification(
            @PathVariable(name = "id") Long id
    ) {
        NotificationResponse notification = notificationService.seenNotification(id);
        return ResponseEntity.status(HttpStatus.OK).body(notification);
    }

    @GetMapping("/seen/count")
    public ResponseEntity<Long> count() {
        Long numberOfNotification = notificationService.countUnSeenNotification();
        return ResponseEntity.status(HttpStatus.OK).body(numberOfNotification);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable("id") Long id) {
        notificationService.deleteNotification(id);
        return ResponseEntity.status(HttpStatus.OK).build();
    }
}
