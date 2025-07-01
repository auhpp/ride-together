package com.ride_together.service;

import com.ride_together.dto.request.MessageRequest;
import com.ride_together.dto.request.SeenMessageRequest;

import java.security.Principal;

public interface MessageService {
    void sendMessage(MessageRequest messageRequest, Principal principal) throws IllegalAccessException;

    void seenMessage(SeenMessageRequest messageRequest, Principal principal);

    Long countUnSeenMessage();

}
