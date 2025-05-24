package com.ride_together.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.ZonedDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class NotificationObject {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    private Long entityId;

    @CreatedDate
    private ZonedDateTime createdAt;

    @ManyToOne
    private EntityType entityType;

    @OneToMany(mappedBy = "notificationObject")
    private List<NotificationChange> notificationChanges;

    @OneToMany(mappedBy = "notificationObject")
    private List<Notification> notifications;
}
