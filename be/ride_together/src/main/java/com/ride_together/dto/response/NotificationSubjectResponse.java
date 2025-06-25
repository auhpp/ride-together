package com.ride_together.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationSubjectResponse {
    private String name;
    private String type;
    private String image;
    private Long subjectId;
}
