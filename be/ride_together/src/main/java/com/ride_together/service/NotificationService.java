package com.ride_together.service;

import com.ride_together.dto.request.NotificationRequest;
import com.ride_together.dto.response.NotificationResponse;
import com.ride_together.dto.response.PageResponse;

public interface NotificationService {
    void createNotification(NotificationRequest notificationRequest) throws IllegalAccessException;

    PageResponse<NotificationResponse> getNotifications(int page, int size);

    void deleteNotification(Long id);

    NotificationResponse seenNotification(Long id);

    Long countUnSeenNotification();

}
