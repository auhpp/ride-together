package com.ride_together.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.ZonedDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class RidePost {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    private LocalDate departureDate;

    @Column(nullable = false)
    private String departureTime;

    @Column(nullable = false)
    private Integer seatAvailable;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String pickupLocation;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String dropOffLocation;

    @Column(nullable = false)
    private Long pricePerKm;

    @Column(columnDefinition = "TEXT")
    private String note;

    @CreatedDate
    private ZonedDateTime createdAt;

    @LastModifiedDate
    private ZonedDateTime updatedAt;

    @ManyToOne
    private Vehicle vehicle;

    @OneToMany(mappedBy = "ridePost")
    private List<Booking> bookings;
}
