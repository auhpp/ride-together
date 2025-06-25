package com.ride_together.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Decorator {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    private Integer offsetValue;

    private Integer length;

    @OneToMany(mappedBy = "decorator")
    private List<NotificationDecorator> notificationDecorators;
}
