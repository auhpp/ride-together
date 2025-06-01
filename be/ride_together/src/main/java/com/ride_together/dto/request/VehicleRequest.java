package com.ride_together.dto.request;

import lombok.*;
import lombok.experimental.FieldDefaults;

@Getter
@Setter
@FieldDefaults(level = AccessLevel.PRIVATE)
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class VehicleRequest {
    Long id;

    String brand;

    String color;

    Integer manufactureYear;

    Integer seat;

    String model;

    String type;

}
