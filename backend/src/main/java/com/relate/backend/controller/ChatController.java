package com.relate.backend.controller;

import com.relate.backend.entity.ChatMessage;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    @Autowired
    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @GetMapping("/history/{connectionId}")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getChatHistory(Principal principal, @PathVariable String connectionId) {
        List<ChatMessage> history = chatService.getChatHistory(connectionId);
        return ResponseEntity.ok(ApiResponse.success(history, "Chat history retrieved successfully!"));
    }

    @PutMapping("/seen/{connectionId}")
    public ResponseEntity<ApiResponse<String>> markMessagesAsSeen(Principal principal, @PathVariable String connectionId) {
        chatService.markAsSeen(connectionId, principal.getName());
        return ResponseEntity.ok(ApiResponse.success(null, "Messages marked as read!"));
    }
}
