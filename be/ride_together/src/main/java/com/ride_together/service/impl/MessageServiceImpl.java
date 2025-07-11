package com.ride_together.service.impl;

import com.ride_together.converter.MessageConverter;
import com.ride_together.dto.request.MessageRequest;
import com.ride_together.dto.request.SeenMessageRequest;
import com.ride_together.entity.*;
import com.ride_together.enums.MessageStatus;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.ConversationRepository;
import com.ride_together.repository.MessageRecipientRepository;
import com.ride_together.repository.MessageRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.MessageService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.messaging.simp.SimpMessageSendingOperations;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.time.ZonedDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class MessageServiceImpl implements MessageService {
    MessageRepository messageRepository;
    UserRepository userRepository;
    ConversationRepository conversationRepository;
    MessageConverter messageConverter;
    SimpMessageSendingOperations simpMessageSendingOperations;
    MessageRecipientRepository messageRecipientRepository;

    @Override
    @Transactional
    public void sendMessage(MessageRequest messageRequest, Principal principal) throws IllegalAccessException {
        if (ValidationUtils.params(messageRequest, List.of("id", "status", "replyMessageId"))) {
            Message message = new Message();
            //Handle reply message
            if (messageRequest.getReplyMessageId() != null) {
                Message replyMessage = messageRepository.findById(messageRequest.getReplyMessageId()).orElseThrow(
                        () -> new AppException(ErrorCode.MESSAGE_NOT_EXISTED)
                );
                message.setReplyMessage(replyMessage);
            }
            message.setContent(messageRequest.getContent());

            String email = principal.getName();
            Users user = userRepository.findByEmail(email).orElseThrow(
                    () -> new AppException(ErrorCode.USER_NOT_EXISTED)
            );
            message.setUser(user);
            message.setStatus(MessageStatus.SENT);
            message.setCreatedAt(ZonedDateTime.now());
            Conversation conversation = conversationRepository.findById(messageRequest.getConversationId())
                    .orElseThrow(() -> new AppException(ErrorCode.CONVERSATION_NOT_EXISTED));
            List<UserConversation> userConversations = conversation.getUserConversations();
            //Create message recipients
            List<MessageRecipient> messageRecipients = userConversations.stream().filter(
                    it -> !Objects.equals(it.getUser().getId(), user.getId())
            ).map(
                    it -> MessageRecipient.builder()
                            .userConversation(it)
                            .message(message)
                            .seen(false)
                            .build()
            ).toList();
            message.setMessageRecipients(messageRecipients);
            messageRepository.save(message);
            //Send to conversation
            simpMessageSendingOperations.convertAndSend(
                    "/topic/conversation/" + conversation.getId(),
                    messageConverter.toResponse(message)
            );
            //Send to user conversations
            conversation.getUserConversations().forEach(
                    it ->
                            simpMessageSendingOperations.convertAndSend(
                                    "/topic/newMessage/" + it.getUser().getEmail(),
                                    messageConverter.toResponse(message)
                            )

            );
        } else {
            throw new AppException(ErrorCode.PARAMS_NOT_VALID);
        }
    }

    @Override
    @Transactional
    public void seenMessage(SeenMessageRequest messageRequest, Principal principal) {
        if (messageRequest.getMessageId() != null) {
            List<Message> messages = messageRepository.findAllById(messageRequest.getMessageId());
            String email = principal.getName();
            //Update message recipient
            List<MessageRecipient> messageRecipients = messages.stream().map(
                    ms -> {
                        Optional<MessageRecipient> messageRecipient =
                                ms.getMessageRecipients().stream().filter(
                                        it -> it.getUserConversation().getUser()
                                                .getEmail().equals(email) && !it.getSeen()
                                ).findFirst();
                        return messageRecipient.orElse(null);
                    }
            ).collect(Collectors.toList());
            messageRecipients = messageRecipients.stream().filter(
                    Objects::nonNull
            ).toList();
            if (!messageRecipients.isEmpty()) {
                messageRecipients = messageRecipients.stream().peek(
                        it -> it.setSeen(true)
                ).toList();
                messageRecipientRepository.saveAll(messageRecipients);
                //Send to sender user
                messages.forEach(message -> {
                    String senderEmail = message.getUser().getEmail();
                    if (!senderEmail.equals(email)) {
                        simpMessageSendingOperations.convertAndSendToUser(
                                senderEmail,
                                "/queue/seenMessage",
                                messageConverter.toResponse(message)
                        );
                        simpMessageSendingOperations.convertAndSend(
                                "/topic/newMessage/" + email,
                                messageConverter.toResponse(message)
                        );
                    }
                });

            }
        }
    }

    @Override
    public Long countUnSeenMessage() {
        String email = SecurityUtil.getCurrentUserLogin();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        return messageRecipientRepository.countUnSeen(user.getId());
    }
}
