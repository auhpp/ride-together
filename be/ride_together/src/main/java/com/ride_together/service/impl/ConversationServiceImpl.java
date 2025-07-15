package com.ride_together.service.impl;

import com.ride_together.converter.ConversationConverter;
import com.ride_together.converter.MessageConverter;
import com.ride_together.dto.request.ConversationRequest;
import com.ride_together.dto.request.UserConversationRequest;
import com.ride_together.dto.response.ConversationResponse;
import com.ride_together.dto.response.MessageResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.entity.Conversation;
import com.ride_together.entity.Message;
import com.ride_together.entity.UserConversation;
import com.ride_together.entity.Users;
import com.ride_together.enums.ConversationType;
import com.ride_together.enums.Status;
import com.ride_together.enums.UserConversationRole;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.ConversationRepository;
import com.ride_together.repository.MessageRepository;
import com.ride_together.repository.UserConversationRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.ConversationService;
import com.ride_together.service.UserConversationService;
import com.ride_together.util.SecurityUtil;
import com.ride_together.util.StringUtil;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ConversationServiceImpl implements ConversationService {
    ConversationRepository conversationRepository;
    ConversationConverter conversationConverter;
    UserConversationRepository userConversationRepository;
    UserConversationService userConversationService;
    MessageRepository messageRepository;
    MessageConverter messageConverter;
    UserRepository userRepository;

    @Override
    @Transactional
    public ConversationResponse createConversation(ConversationRequest conversationRequest)
            throws IllegalAccessException {
        if (conversationRequest.getType().equals(ConversationType.PRIVATE.name()) &&
                conversationRequest.getUserConversations() != null &&
                conversationRequest.getUserConversations().size() == 2
        ) {
            Optional<List<UserConversation>> userConversation = userConversationRepository.existedConversation(
                    conversationRequest.getUserConversations().stream().map(
                            UserConversationRequest::getUserId
                    ).toList(),
                    2L,
                    ConversationType.PRIVATE.name()
            );
            if (userConversation.isPresent() && userConversation.get().size() == 2) {
                return conversationConverter.toResponse(userConversation.get().getFirst().getConversation());
            }
        }
        if (conversationRequest.getId() != null) {
            Conversation conversation = conversationRepository.findById(conversationRequest.getId()).orElseThrow(
                    () -> new AppException(ErrorCode.CONVERSATION_NOT_EXISTED)
            );
            if (StringUtil.validate(conversationRequest.getName())) {
                conversation.setName(conversationRequest.getName());
            }
            conversationRepository.save(conversation);
            return conversationConverter.toResponse(conversation);
        } else {
            if (ValidationUtils.params(conversationRequest, List.of("id", "name"))) {
                Conversation conversation = new Conversation();
                if (StringUtil.validate(conversationRequest.getName()))
                    conversation.setName(conversationRequest.getName());
                if (Objects.equals(conversationRequest.getType(), ConversationType.PRIVATE.name())) {
                    conversation.setType(ConversationType.PRIVATE);
                } else {
                    conversation.setType(ConversationType.PUBLIC);
                }
                conversation.setCreatedAt(ZonedDateTime.now());
                conversation.setStatus(Status.ACTIVE);
                conversationRepository.save(conversation);
                conversationRequest.getUserConversations().forEach(
                        it ->
                        {
                            try {
                                it.setConversationId(conversation.getId());
                                userConversationService.createUserConversation(it);
                            } catch (IllegalAccessException e) {
                                throw new AppException(ErrorCode.CREATE_USER_CONVERSATION_FAIL);
                            }
                        }
                );

                return conversationConverter.toResponse(conversation);
            } else throw new AppException(ErrorCode.PARAMS_NOT_VALID);
        }
    }

    @Override
    public PageResponse<MessageResponse> getMessages(Long id, int page, int size) {
        if (id != null) {
            Pageable pageable = PageRequest.of(page - 1, size, Sort.by("id").descending());
            Page<Message> messages = messageRepository.findMessagesByConversationId(id, pageable);
            return PageResponse.<MessageResponse>builder()
                    .pageSize(size)
                    .totalElements(messages.getTotalElements())
                    .currentPage(page)
                    .totalPage(messages.getTotalPages())
                    .data(messages.stream().map(messageConverter::toResponse).toList())
                    .build();
        }
        return null;
    }

    @Override
    public PageResponse<ConversationResponse> getConversations(int page, int size) {
        String email = SecurityUtil.getCurrentUserLogin();
        Users user = userRepository.findByEmail(email).orElseThrow(
                () -> new AppException(ErrorCode.USER_NOT_EXISTED)
        );
        Pageable pageable = PageRequest.of(page - 1, size);
        Page<Conversation> conversations = userConversationRepository.findByUserId(user.getId(), pageable);
        return PageResponse.<ConversationResponse>builder()
                .pageSize(size)
                .totalElements(conversations.getTotalElements())
                .currentPage(page)
                .totalPage(conversations.getTotalPages())
                .data(conversations.stream().map(
                        conversationConverter::toResponse
                ).toList())
                .build();
    }

    @Override
    public ConversationResponse findById(Long id) {
        Conversation conversation = conversationRepository.findById(id).orElseThrow(
                () -> new AppException(ErrorCode.CONVERSATION_NOT_EXISTED)
        );
        return conversationConverter.toResponse(conversation);
    }


    @Override
    public ConversationResponse updateConversation(ConversationRequest conversationRequest) {
        if (conversationRequest.getId() != null) {
            Conversation conversation = conversationRepository.findById(conversationRequest.getId()).orElseThrow(
                    () -> new AppException(ErrorCode.CONVERSATION_NOT_EXISTED)
            );
            String email = SecurityUtil.getCurrentUserLogin();
            boolean valid = conversation.getUserConversations().stream().anyMatch(
                    it -> it.getRole().equals(UserConversationRole.ADMIN)
                            && it.getUser().getEmail().equals(email)
            );
            if (!valid) {
                throw new AppException(ErrorCode.FORBIDDEN);
            }
            if (conversationRequest.getName() != null) {
                conversation.setName(conversationRequest.getName());
            }
            if (StringUtil.validate(conversationRequest.getStatus())) {
                conversation.setStatus(conversationRequest.getStatus().equals(Status.ACTIVE.name())
                        ? Status.ACTIVE : Status.INACTIVE);
            }
            conversationRepository.save(conversation);
            return conversationConverter.toResponse(conversation);
        } else {
            throw new AppException(ErrorCode.PARAMS_NOT_VALID);
        }
    }
}
