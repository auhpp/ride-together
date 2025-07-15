package com.ride_together.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZonedDateTime;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponse {
    Long id;

    String email;

    String avatar;

    String address;

    String fullName;

    String phoneNumber;

    String gender;

    LocalDate dateOfBirth;

    String biography;

    Integer drivingExperience;

    RoleResponse role;

    ZonedDateTime createdAt;

    String status;

    Float rating;

    Boolean online;

    LocalDateTime lastSeen;
}
