package com.ride_together.entity;

import com.ride_together.enums.ConversationType;
import com.ride_together.enums.Status;
import jakarta.persistence.*;
import lombok.*;

import java.time.ZonedDateTime;
import java.util.List;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Conversation {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    private String name;

    private ZonedDateTime createdAt;

    private Status status;

    @Enumerated(EnumType.STRING)
    private ConversationType type;

    @OneToMany(mappedBy = "conversation", cascade = CascadeType.PERSIST)
    private List<UserConversation> userConversations;
}
