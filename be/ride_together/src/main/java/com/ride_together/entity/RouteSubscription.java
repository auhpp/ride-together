package com.ride_together.entity;

import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.Point;

import java.time.ZonedDateTime;

@Entity
@Setter
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RouteSubscription {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String startLocation;

    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point startLocationCoordinates;

    @Column(columnDefinition = "TEXT")
    private String endLocation;

    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point endLocationCoordinates;

    @Column(nullable = false)
    private ZonedDateTime createdAt;

    @Column(nullable = false)
    private ZonedDateTime updatedAt;

    @ManyToOne
    private Users user;
}
