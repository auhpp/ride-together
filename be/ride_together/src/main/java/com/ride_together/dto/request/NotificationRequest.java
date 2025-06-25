package com.ride_together.dto.request;

import com.ride_together.enums.NotificationSubjectType;
import com.ride_together.enums.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationRequest {
    private NotificationType type;
    private List<Long> recipientIds;
    private NotificationSubjectType subjectType;
    private Long subjectId;
    private NotificationSubjectType targetType;
    private Long targetId;
}
