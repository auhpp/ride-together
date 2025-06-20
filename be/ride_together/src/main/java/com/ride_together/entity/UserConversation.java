package com.ride_together.entity;

import com.ride_together.enums.UserConversationRole;
import com.ride_together.enums.UserConversationStatus;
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
public class UserConversation {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    private ZonedDateTime createdAt;

    @Enumerated(EnumType.STRING)
    private UserConversationStatus status;

    @Enumerated(EnumType.STRING)
    private UserConversationRole role;

    @ManyToOne
    private Users user;

    @ManyToOne
    private Conversation conversation;

    @OneToMany(mappedBy = "userConversation")
    private List<MessageRecipient> messageRecipients;
}
