package com.ride_together.entity;

import com.ride_together.enums.Canceler;
import com.ride_together.enums.RideRequestStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.locationtech.jts.geom.LineString;
import org.locationtech.jts.geom.Point;

import java.time.LocalDate;
import java.time.ZonedDateTime;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class RideDriverPost {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    private LocalDate departureDate;

    @Column(nullable = false)
    private Integer seat;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String startLocation;

    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point startLocationCoordinates;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String endLocation;

    @Column(columnDefinition = "geometry(Point, 4326)")
    private Point endLocationCoordinates;

    @Column(columnDefinition = "geometry(LineString, 4326)")
    private LineString route;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Enumerated(EnumType.STRING)
    private Canceler canceler;

    @Column(nullable = false)
    private ZonedDateTime createdAt;

    @Column(nullable = false)
    private ZonedDateTime updatedAt;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private RideRequestStatus status;

    @ManyToOne
    private Users user;
}
