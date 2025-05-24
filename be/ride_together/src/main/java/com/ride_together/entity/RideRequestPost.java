package com.ride_together.entity;

import com.ride_together.enums.RideRequestStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.ZonedDateTime;

@Entity
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class RideRequestPost {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    private LocalDate departureDate;

    @Column(nullable = false)
    private String departureTime;

    @Column(nullable = false)
    private Integer seatNeeded;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String pickupLocation;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String dropOffLocation;

    @Column(columnDefinition = "TEXT")
    private String note;

    @CreatedDate
    private ZonedDateTime createdAt;

    @LastModifiedDate
    private ZonedDateTime updatedAt;

    @Column(nullable = false)
    private RideRequestStatus status;

    @ManyToOne
    private Users user;
}
