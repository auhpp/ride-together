package com.ride_together.entity;


import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class MessageRecipient {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    private Boolean seen;

    @ManyToOne
    private UserConversation userConversation;

    @ManyToOne
    private Message message;
}
