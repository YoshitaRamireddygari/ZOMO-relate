package com.relate.backend.service;

import com.relate.backend.entity.Notification;

import java.util.List;

public interface NotificationService {
    Notification createNotification(String username, String title, String message, String type);
    List<Notification> getNotificationsForUser(String username);
    void markAsRead(Long notificationId, String username);
    void markAllAsRead(String username);
    long getUnreadCount(String username);
}
