package com.ride_together.service;

import com.ride_together.dto.request.UserConversationRequest;
import com.ride_together.dto.response.UserConversationResponse;

public interface UserConversationService {
    UserConversationResponse createUserConversation(UserConversationRequest userConversationRequest)
            throws IllegalAccessException;
}
