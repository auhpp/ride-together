package com.ride_together.service.impl;

import com.ride_together.converter.UserConversationConverter;
import com.ride_together.dto.request.UserConversationRequest;
import com.ride_together.dto.response.UserConversationResponse;
import com.ride_together.entity.Conversation;
import com.ride_together.entity.UserConversation;
import com.ride_together.entity.Users;
import com.ride_together.enums.UserConversationRole;
import com.ride_together.enums.UserConversationStatus;
import com.ride_together.exception.AppException;
import com.ride_together.exception.ErrorCode;
import com.ride_together.repository.ConversationRepository;
import com.ride_together.repository.UserConversationRepository;
import com.ride_together.repository.UserRepository;
import com.ride_together.service.UserConversationService;
import com.ride_together.util.ValidationUtils;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZonedDateTime;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserConversationServiceImpl implements UserConversationService {
    UserConversationRepository userConversationRepository;
    ConversationRepository conversationRepository;
    UserRepository userRepository;
    UserConversationConverter userConversationConverter;

    @Override
    @Transactional
    public UserConversationResponse createUserConversation(UserConversationRequest userConversationRequest)
            throws IllegalAccessException {
        if (userConversationRequest.getId() == null) {
            if (ValidationUtils.params(userConversationRequest, List.of("id", "status", "seen"))) {
                UserConversation userConversation = new UserConversation();
                if (Objects.equals(userConversationRequest.getRole(), UserConversationRole.ADMIN.name())) {
                    userConversation.setRole(UserConversationRole.ADMIN);
                } else {
                    userConversation.setRole(UserConversationRole.MEMBER);
                }
                userConversation.setStatus(UserConversationStatus.ACTIVE);
                userConversation.setCreatedAt(ZonedDateTime.now());
                Conversation conversation = conversationRepository.findById(userConversationRequest.getConversationId())
                        .orElseThrow(() -> new AppException(ErrorCode.CONVERSATION_NOT_EXISTED));
                userConversation.setConversation(conversation);
                Users user = userRepository.findById(userConversationRequest.getUserId())
                        .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
                userConversation.setUser(user);
                userConversationRepository.save(userConversation);
                return userConversationConverter.toResponse(userConversation);
            } else {
                throw new AppException(ErrorCode.PARAMS_NOT_VALID);
            }
        }
        return null;
    }
}
