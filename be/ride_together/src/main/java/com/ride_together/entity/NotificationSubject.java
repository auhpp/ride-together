package com.ride_together.entity;

import com.ride_together.enums.NotificationSubjectType;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class NotificationSubject {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Enumerated(EnumType.STRING)
    private NotificationSubjectType type;

    private String name;

    private Long subjectId;

    private String image;

    @OneToMany(mappedBy = "notificationSubject")
    private List<Notification> notifications;
}
