package com.ride_together.entity;

import com.ride_together.enums.MessageStatus;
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
public class Message {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;


    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private MessageStatus status;

    @Column(nullable = false)
    private ZonedDateTime createdAt;

    @ManyToOne
    private Users user;

    @OneToOne
    private Message replyMessage;

    @OneToMany(mappedBy = "message", cascade = CascadeType.PERSIST)
    private List<MessageRecipient> messageRecipients;
}
