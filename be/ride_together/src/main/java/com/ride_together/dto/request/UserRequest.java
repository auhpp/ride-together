package com.ride_together.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserRequest {
    Long id;

    String email;

    String fullName;

    String avatar;

    String phoneNumber;

    String gender;

    LocalDate dateOfBirth;

    String biography;

    Integer drivingExperience;

    String status;
}
