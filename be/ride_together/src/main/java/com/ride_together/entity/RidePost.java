package com.ride_together.entity;

import com.ride_together.enums.Canceler;
import com.ride_together.enums.PriceType;
import com.ride_together.enums.RidePostStatus;
import jakarta.persistence.*;
import lombok.*;
import org.locationtech.jts.geom.LineString;
import org.locationtech.jts.geom.Point;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RidePost {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    private LocalDate departureDate;

    @Column(nullable = false)
    private LocalTime departureTime;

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

    private Long price;

    @Enumerated(EnumType.STRING)
    private PriceType priceType;

    @Column(columnDefinition = "TEXT")
    private String note;

    @Enumerated(EnumType.STRING)
    private RidePostStatus status;

    @Enumerated(EnumType.STRING)
    private Canceler canceler;

    @Column(nullable = false)
    private ZonedDateTime createdAt;

    @Column(nullable = false)
    private ZonedDateTime updatedAt;

    @ManyToOne
    private Vehicle vehicle;

    @OneToMany(mappedBy = "ridePost")
    private List<Booking> bookings;

    @OneToMany(mappedBy = "ridePost")
    private List<Review> reviews;
}
