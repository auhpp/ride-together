package com.ride_together.service;

import com.ride_together.dto.request.ConversationRequest;
import com.ride_together.dto.response.ConversationResponse;
import com.ride_together.dto.response.MessageResponse;
import com.ride_together.dto.response.PageResponse;

public interface ConversationService {
    ConversationResponse createConversation(ConversationRequest conversationRequest)
            throws IllegalAccessException;

    PageResponse<MessageResponse> getMessages(Long id, int page, int size);

    PageResponse<ConversationResponse> getConversations(int page, int size);

    ConversationResponse findById(Long id);

    ConversationResponse updateConversation(ConversationRequest conversationRequest);

}
