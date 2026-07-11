package com.relate.backend.websocket;

import com.relate.backend.entity.ChatMessage;
import com.relate.backend.service.ChatService;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatSocketController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @Autowired
    public ChatSocketController(ChatService chatService, SimpMessagingTemplate messagingTemplate) {
        this.chatService = chatService;
        this.messagingTemplate = messagingTemplate;
    }

    // Handles user sending a chat message
    @MessageMapping("/chat.send")
    public void sendMessage(@Payload ChatMessage message) {
        ChatMessage savedMessage = chatService.saveMessage(message);
        
        // Broadcasts message to the specific connection room
        messagingTemplate.convertAndSend("/topic/connection/" + savedMessage.getConnectionId(), savedMessage);
    }

    // Handles user typing status
    @MessageMapping("/chat.typing")
    public void handleTypingStatus(@Payload TypingPayload payload) {
        // Broadcasts typing state to the other user in the connection room
        messagingTemplate.convertAndSend("/topic/connection/" + payload.getConnectionId() + "/typing", payload);
    }

    // Payload model for typing states
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TypingPayload {
        private String connectionId;
        private String username;
        private boolean typing;
    }
}
