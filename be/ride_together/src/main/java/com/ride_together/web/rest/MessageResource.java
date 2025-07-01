package com.ride_together.web.rest;

import com.ride_together.dto.request.MessageRequest;
import com.ride_together.dto.request.SeenMessageRequest;
import com.ride_together.service.MessageService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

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

    @GetMapping("/message/seen/count")
    public ResponseEntity<Long> countUnSeenMessage() {
        Long numberOfMessage = messageService.countUnSeenMessage();
        return ResponseEntity.status(HttpStatus.OK).body(numberOfMessage);
    }

}
