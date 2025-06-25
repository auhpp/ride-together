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
public class NotificationTarget {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Enumerated(EnumType.STRING)
    private NotificationSubjectType type;

    private String name;

    private Long targetId;

    @OneToMany(mappedBy = "notificationTarget")
    private List<Notification> notifications;
}
