package com.ride_together.websocket.web.controller;

import com.ride_together.dto.request.MessageRequest;
import com.ride_together.dto.request.SeenMessageRequest;
import com.ride_together.service.MessageService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class MessageResource {
    MessageService messageService;

    @MessageMapping("/sendMessage")
    public void sendMessage(@Payload MessageRequest messageRequest,
                            Principal user
    ) throws IllegalAccessException {
        messageService.sendMessage(messageRequest, user);
    }


    @MessageMapping("/seenMessage")
    public void seenMessage(@Payload SeenMessageRequest messageRequest,
                            Principal user
    ) {
        messageService.seenMessage(messageRequest, user);
    }


}
