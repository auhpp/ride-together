package com.ride_together.entity;

import com.ride_together.enums.NotificationType;
import jakarta.persistence.*;
import lombok.*;

import java.time.ZonedDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Enumerated(EnumType.STRING)
    private NotificationType type;

    private String url;

    private String content;

    private ZonedDateTime createdAt;

    @OneToMany(mappedBy = "notification", cascade = {CascadeType.PERSIST, CascadeType.REMOVE})
    private List<NotificationRecipient> notificationRecipients;

    @ManyToOne
    private NotificationTarget notificationTarget;

    @OneToMany(mappedBy = "notification", cascade = {CascadeType.PERSIST, CascadeType.REMOVE})
    private List<NotificationDecorator> notificationDecorators;

    @ManyToOne
    private NotificationSubject notificationSubject;
}
