package com.ride_together.service.impl;

import com.ride_together.converter.NotificationConverter;
import com.ride_together.dto.request.NotificationRequest;
import com.ride_together.dto.response.NotificationResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.*;
import com.ride_together.enums.NotificationSubjectType;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.*;
import com.ride_together.service.NotificationService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class NotificationServiceImp implements NotificationService {
    NotificationSubjectRepository notificationSubjectRepository;
    NotificationRepository notificationRepository;
    DecoratorRepository decoratorRepository;
    NotificationTargetRepository notificationTargetRepository;
    UserRepository userRepository;
    SimpMessageSendingOperations simpMessageSendingOperations;
    NotificationConverter notificationConverter;

    @Override
    @Transactional
    public void createNotification(NotificationRequest notificationRequest)
            throws IllegalAccessException {
        if (ValidationUtils.params(notificationRequest, List.of())) {
            Notification notification = new Notification();
            notification.setCreatedAt(ZonedDateTime.now());
            notification.setType(notificationRequest.getType());

            //Handle notification target
            Optional<NotificationTarget> notificationTarget = notificationTargetRepository.findByTargetIdAndType(
                    notificationRequest.getTargetId(), notificationRequest.getTargetType()
            );
            if (notificationTarget.isPresent()) {
                notification.setNotificationTarget(notificationTarget.get());
            } else {
                NotificationTarget notificationTargetEntity = NotificationTarget.builder()
                        .targetId(notificationRequest.getTargetId())
                        .type(notificationRequest.getTargetType())
                        .build();
                notificationTargetRepository.save(notificationTargetEntity);
                notification.setNotificationTarget(notificationTargetEntity);
            }

            //Handle notification subject
            Optional<NotificationSubject> notificationSubject = notificationSubjectRepository
                    .findBySubjectIdAndType(
                            notificationRequest.getSubjectId(), notificationRequest.getSubjectType()
                    );
            if (notificationSubject.isPresent()) {
                notification.setNotificationSubject(notificationSubject.get());
            } else {
                NotificationSubject notificationSubjectEntity = NotificationSubject.builder()
                        .subjectId(notificationRequest.getSubjectId())
                        .type(notificationRequest.getSubjectType())
                        .build();
                if (notificationRequest.getSubjectType().equals(NotificationSubjectType.USER)) {
                    Users user = userRepository.findById(notificationRequest.getSubjectId()).orElseThrow(
                            () -> new AppException(ErrorCode.USER_NOT_EXISTED)
                    );
                    notificationSubjectEntity.setName(user.getFullName());
                    notificationSubjectEntity.setImage(user.getAvatar());
                }
                notificationSubjectRepository.save(notificationSubjectEntity);
                notification.setNotificationSubject(notificationSubjectEntity);
            }

            //Handle content of notification
            StringBuilder content = new StringBuilder();
            NotificationSubject notificationSubjectExisted = notification.getNotificationSubject();
            if (notificationSubjectExisted.getType().equals(NotificationSubjectType.USER)) {
                content.append(notificationSubjectExisted.getName());
                //Handle decorator
                Optional<Decorator> decorator = decoratorRepository.findByOffsetValueAndLength(0,
                        notificationSubjectExisted.getName().length());
                if (decorator.isPresent()) {
                    notification.setNotificationDecorators(List.of(NotificationDecorator.builder()
                            .decorator(decorator.get())
                            .notification(notification)
                            .build()));
                } else {
                    Decorator decoratorEntity = Decorator.builder().offsetValue(0)
                            .length(notificationSubjectExisted.getName().length())
                            .build();
                    decoratorRepository.save(decoratorEntity);
                    notification.setNotificationDecorators(List.of(NotificationDecorator.builder()
                            .decorator(decoratorEntity)
                            .notification(notification)
                            .build()));
                }
            }
            content.append(" ").append(notification.getType().getDescription());
            notification.setContent(content.toString());

            //Handle url of notification
            notification.setUrl(notification.getType().getEndpoint() + "/" + notification.getNotificationTarget()
                    .getTargetId());

            //Handle recipient
            List<Users> users = userRepository.findAllById(notificationRequest.getRecipientIds());
            List<NotificationRecipient> notificationRecipients = users.stream().map(
                    it -> NotificationRecipient.builder()
                            .createdAt(ZonedDateTime.now())
                            .user(it)
                            .notification(notification)
                            .build()
            ).toList();
            notification.setNotificationRecipients(notificationRecipients);

            notificationRepository.save(notification);

            //notice to users
            notification.getNotificationRecipients().forEach(
                    it ->
                            simpMessageSendingOperations.convertAndSend(
                                    "/topic/notification/" + it.getUser().getEmail(),
                                    notificationConverter.toResponse(notification)
                            )
            );
        } else {
            throw new AppException(ErrorCode.PARAMS_NOT_VALID);
        }
    }

    @Override
    public PageResponse<NotificationResponse> getNotifications(int page, int size) {
        String email = SecurityUtil.getCurrentUserLogin();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<Notification> notifications = notificationRepository.findByUserId(user.getId(), pageable);
        return PageResponse.<NotificationResponse>builder()
                .pageSize(size)
                .totalElements(notifications.getTotalElements())
                .currentPage(page)
                .totalPage(notifications.getTotalPages())
                .data(notifications.stream().map(
                        notificationConverter::toResponse
                ).toList())
                .build();
    }

    @Override
    public void deleteNotification(Long id) {
        if (id != null) {
            notificationRepository.deleteById(id);
        }
    }
}
