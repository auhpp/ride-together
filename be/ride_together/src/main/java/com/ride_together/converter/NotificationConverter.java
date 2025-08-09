package com.ride_together.converter;

import com.ride_together.dto.response.DecoratorResponse;
import com.ride_together.dto.response.NotificationResponse;
import com.ride_together.dto.response.NotificationSubjectResponse;
import com.ride_together.entity.Notification;
import com.ride_together.entity.NotificationRecipient;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NotificationConverter {
    ModelMapper modelMapper;

    public NotificationResponse toResponse(Notification notification, String email) {
        NotificationResponse response = modelMapper.map(notification, NotificationResponse.class);
        response.setDecorators(
                notification.getNotificationDecorators().stream().map(
                        it -> DecoratorResponse.builder()
                                .offset(it.getDecorator().getOffsetValue())
                                .length(it.getDecorator().getLength())
                                .build()
                ).toList()
        );
        NotificationRecipient notificationRecipient = notification.getNotificationRecipients().stream().filter(
                it -> it.getUser().getEmail().equals(email)
        ).findFirst().get();
        response.setSeen(notificationRecipient.getSeen());
        response.setNotificationSubject(
                NotificationSubjectResponse.builder()
                        .image(notification.getNotificationSubject().getImage())
                        .type(notification.getNotificationSubject().getType().name())
                        .name(notification.getNotificationSubject().getName())
                        .subjectId(notification.getNotificationSubject().getSubjectId())
                        .build()
        );
        return response;
    }
}
