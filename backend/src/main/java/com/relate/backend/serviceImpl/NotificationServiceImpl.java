package com.relate.backend.serviceImpl;

import com.relate.backend.entity.Notification;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.repository.NotificationRepository;
import com.relate.backend.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Autowired
    public NotificationServiceImpl(NotificationRepository notificationRepository, SimpMessagingTemplate messagingTemplate) {
        this.notificationRepository = notificationRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    @Transactional
    public Notification createNotification(String username, String title, String message, String type) {
        Notification notification = new Notification();
        notification.setUsername(username.toLowerCase().trim());
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setRead(false);
        notification.setTimestamp(LocalDateTime.now());

        Notification savedNotification = notificationRepository.save(notification);

        // Broadcast real-time notification update to client over WebSocket
        try {
            messagingTemplate.convertAndSend("/topic/notifications/" + username.toLowerCase().trim(), savedNotification);
        } catch (Exception e) {
            // Log and bypass to prevent transactional failures if socket template is inactive during tests
            System.err.println("Could not send real-time notification socket payload: " + e.getMessage());
        }

        return savedNotification;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Notification> getNotificationsForUser(String username) {
        return notificationRepository.findByUsernameOrderByTimestampDesc(username.toLowerCase().trim());
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId, String username) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with ID: " + notificationId));

        if (!notification.getUsername().equalsIgnoreCase(username)) {
            throw new BadRequestException("You are not authorized to modify this notification!");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead(String username) {
        List<Notification> notifications = notificationRepository.findByUsernameOrderByTimestampDesc(username.toLowerCase().trim());
        boolean updated = false;

        for (Notification notif : notifications) {
            if (!notif.getRead()) {
                notif.setRead(true);
                updated = true;
            }
        }

        if (updated) {
            notificationRepository.saveAll(notifications);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(String username) {
        return notificationRepository.countByUsernameAndReadFalse(username.toLowerCase().trim());
    }
}
