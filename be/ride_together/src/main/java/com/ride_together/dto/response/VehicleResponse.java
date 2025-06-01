package com.ride_together.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.ZonedDateTime;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class VehicleResponse {
    Long id;

    String brand;

    String color;

    Integer manufactureYear;

    Integer seat;

    ZonedDateTime createdAt;

    ZonedDateTime updatedAt;

    String model;

    String type;


}
