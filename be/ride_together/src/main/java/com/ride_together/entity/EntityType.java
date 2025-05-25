package com.ride_together.entity;

import com.ride_together.enums.NotificationType;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class EntityType {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    private String entityTable;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private NotificationType notificationType;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String notificationDescription;

    @OneToMany(mappedBy = "entityType")
    private List<NotificationObject> notificationObjects;
}
