package com.ride_together.entity;

import com.ride_together.enums.BookingStatus;
import com.ride_together.enums.Canceler;
import jakarta.persistence.*;
import lombok.*;

import java.time.ZonedDateTime;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    @Column(nullable = false)
    private Integer seat;

    @Column(nullable = false)
    private ZonedDateTime createdAt;

    @Column(nullable = false)
    private ZonedDateTime updatedAt;

    @Enumerated(EnumType.STRING)
    private Canceler canceler;

    @ManyToOne
    private Users user;

    @ManyToOne
    private RidePost ridePost;

    @OneToOne(mappedBy = "booking")
    private Review review;
}
