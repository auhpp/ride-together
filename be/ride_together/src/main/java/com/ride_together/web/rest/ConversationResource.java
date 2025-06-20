package com.ride_together.web.rest;

import com.ride_together.dto.request.ConversationRequest;
import com.ride_together.dto.response.ConversationResponse;
import com.ride_together.dto.response.MessageResponse;
import com.ride_together.dto.response.PageResponse;
import com.ride_together.service.ConversationService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/conversation")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class ConversationResource {
    ConversationService conversationService;

    @PostMapping
    public ResponseEntity<ConversationResponse> createConversation(
            @RequestBody ConversationRequest conversationRequest) throws IllegalAccessException {
        ConversationResponse conversationResponse = conversationService.createConversation(conversationRequest);
        return ResponseEntity.status(HttpStatus.CREATED).body(conversationResponse);
    }

    @PostMapping("/update")
    public ResponseEntity<ConversationResponse> updateConversation(
            @RequestBody ConversationRequest conversationRequest) {
        ConversationResponse conversationResponse = conversationService.updateConversation(conversationRequest);
        return ResponseEntity.status(HttpStatus.OK).body(conversationResponse);
    }

    @GetMapping("/{id}/message")
    public ResponseEntity<PageResponse<MessageResponse>> getMessages(
            @PathVariable("id") Long id,
            @RequestParam(value = "page", required = false, defaultValue = "1") int page,
            @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<MessageResponse> res = conversationService.getMessages(
                id, page, size
        );
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }

    @GetMapping
    public ResponseEntity<PageResponse<ConversationResponse>> getConversations(
            @RequestParam(value = "page", required = false, defaultValue = "1") int page,
            @RequestParam(value = "size", required = false, defaultValue = "10") int size
    ) {
        PageResponse<ConversationResponse> res = conversationService.getConversations(
                page, size
        );
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ConversationResponse> findById(
            @PathVariable("id") Long id
    ) {
        ConversationResponse res = conversationService.findById(id);
        return ResponseEntity.status(HttpStatus.OK).body(res);
    }
}
