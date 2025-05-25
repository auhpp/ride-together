package com.ride_together.entity;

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
public class NotificationObject {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    private Long entityId;

    @Column(nullable = false)
    private ZonedDateTime createdAt;

    @ManyToOne
    private EntityType entityType;

    @OneToMany(mappedBy = "notificationObject")
    private List<NotificationChange> notificationChanges;

    @OneToMany(mappedBy = "notificationObject")
    private List<Notification> notifications;
}
