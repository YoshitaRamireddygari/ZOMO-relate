package com.relate.backend.serviceImpl;

import com.relate.backend.entity.ChatMessage;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.repository.ChatMessageRepository;
import com.relate.backend.repository.ConnectionRepository;
import com.relate.backend.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ChatServiceImpl implements ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final ConnectionRepository connectionRepository;
    private final com.relate.backend.service.NotificationService notificationService;

    @Autowired
    public ChatServiceImpl(ChatMessageRepository chatMessageRepository, 
                           ConnectionRepository connectionRepository,
                           com.relate.backend.service.NotificationService notificationService) {
        this.chatMessageRepository = chatMessageRepository;
        this.connectionRepository = connectionRepository;
        this.notificationService = notificationService;
    }

    @Override
    @Transactional
    public ChatMessage saveMessage(ChatMessage message) {
        if (!connectionRepository.existsById(message.getConnectionId())) {
            throw new ResourceNotFoundException("Connection matching ID not found: " + message.getConnectionId());
        }
        
        if (message.getTimestamp() == null) {
            message.setTimestamp(LocalDateTime.now());
        }
        message.setSeen(false);

        ChatMessage savedMessage = chatMessageRepository.save(message);

        // Fetch connection to find recipient and trigger alert notification
        connectionRepository.findById(message.getConnectionId()).ifPresent(connection -> {
            String recipient = connection.getUsernames().stream()
                    .filter(u -> !u.equalsIgnoreCase(message.getSender()))
                    .findFirst()
                    .orElse(null);
            if (recipient != null) {
                notificationService.createNotification(
                        recipient,
                        "New Message",
                        "You received a new message from " + message.getSender(),
                        "MESSAGE"
                );
            }
        });

        return savedMessage;
    }

    @Override
    @Transactional(readOnly = true)
    public List<ChatMessage> getChatHistory(String connectionId) {
        if (!connectionRepository.existsById(connectionId)) {
            throw new ResourceNotFoundException("Connection matching ID not found: " + connectionId);
        }
        return chatMessageRepository.findByConnectionIdOrderByTimestampAsc(connectionId);
    }

    @Override
    @Transactional
    public void markAsSeen(String connectionId, String username) {
        if (!connectionRepository.existsById(connectionId)) {
            throw new ResourceNotFoundException("Connection matching ID not found: " + connectionId);
        }

        List<ChatMessage> messages = chatMessageRepository.findByConnectionIdOrderByTimestampAsc(connectionId);
        boolean updated = false;

        for (ChatMessage msg : messages) {
            if (!msg.getSender().equalsIgnoreCase(username) && !msg.getSeen()) {
                msg.setSeen(true);
                updated = true;
            }
        }

        if (updated) {
            chatMessageRepository.saveAll(messages);
        }
    }
}
