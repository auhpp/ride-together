package com.ride_together.dto.response;


import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageRecipientResponse {
    private Long id;
    private UserResponse user;
    private boolean seen;
}
