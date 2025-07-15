package com.ride_together.entity;

import com.ride_together.enums.Gender;
import com.ride_together.enums.Status;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZonedDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Users {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    private String fullName;

    private String avatar;

    private String phoneNumber;

    private Gender gender;

    private LocalDate dateOfBirth;

    private String address;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(columnDefinition = "TEXT")
    private String biography;

    @Column(columnDefinition = "TEXT")
    private String refreshToken;

    private Integer drivingExperience;

    @Column(nullable = false)
    private ZonedDateTime createdAt;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private Status status;

    private Boolean online;

    private LocalDateTime lastSeen;

    @ManyToOne
    private Role role;

    @OneToMany(mappedBy = "user")
    private List<RideRequest> rideRequestPosts;

    @OneToMany(mappedBy = "user")
    private List<UserConversation> userConversations;

    @OneToMany(mappedBy = "user")
    private List<Message> messages;

    @OneToMany(mappedBy = "user")
    private List<Vehicle> vehicles;

    @OneToMany(mappedBy = "user")
    private List<Review> reviews;

    @OneToMany(mappedBy = "user")
    private List<Booking> bookings;

    @OneToMany(mappedBy = "user")
    private List<NotificationRecipient> notificationRecipients;

    @OneToMany(mappedBy = "user")
    private List<RouteSubscription> routeSubscriptions;

}
