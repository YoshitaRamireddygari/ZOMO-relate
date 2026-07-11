package com.relate.backend.service;

import com.relate.backend.entity.ChatMessage;

import java.util.List;

public interface ChatService {
    ChatMessage saveMessage(ChatMessage message);
    List<ChatMessage> getChatHistory(String connectionId);
    void markAsSeen(String connectionId, String username);
}
