package com.ride_together.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.ZonedDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {
    private Long id;
    private String content;
    private String url;
    private NotificationSubjectResponse notificationSubject;
    private List<DecoratorResponse> decorators;
    private ZonedDateTime createdAt;
    private boolean seen;
}
