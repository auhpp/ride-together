package com.ride_together.entity;

import com.ride_together.enums.Gender;
import com.ride_together.enums.Status;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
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
public class Users {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    private String fullName;

    private String avatar;

    private String phoneNumber;

    private Gender gender;

    private LocalDate dateOfBirth;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(columnDefinition = "TEXT")
    private String biography;

    private Integer drivingExperience;

    @CreatedDate
    private ZonedDateTime createdAt;

    @Column(nullable = false)
    private Status status;

    @ManyToOne
    private Role role;

    @OneToMany(mappedBy = "user")
    private List<RideRequestPost> rideRequestPosts;

    @OneToMany(mappedBy = "user")
    private List<Message> messages;

    @OneToMany(mappedBy = "user")
    private List<Vehicle> vehicles;

    @OneToMany(mappedBy = "user")
    private List<Review> reviews;

    @OneToMany(mappedBy = "user")
    private List<Booking> bookings;

    @OneToMany(mappedBy = "user")
    private List<NotificationChange> notificationChanges;

    @OneToMany(mappedBy = "user")
    private List<Notification> notifications;

}
