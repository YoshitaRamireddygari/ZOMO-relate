package com.relate.backend.controller;

import com.relate.backend.entity.Notification;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    @Autowired
    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Notification>>> getMyNotifications(Principal principal) {
        List<Notification> notifications = notificationService.getNotificationsForUser(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(notifications, "Notifications retrieved successfully!"));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(Principal principal) {
        long count = notificationService.getUnreadCount(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(count, "Unread count retrieved successfully!"));
    }

    @PutMapping("/read/{id}")
    public ResponseEntity<ApiResponse<String>> markAsRead(Principal principal, @PathVariable Long id) {
        notificationService.markAsRead(id, principal.getName());
        return ResponseEntity.ok(ApiResponse.success(null, "Notification marked as read!"));
    }

    @PutMapping("/read-all")
    public ResponseEntity<ApiResponse<String>> markAllAsRead(Principal principal) {
        notificationService.markAllAsRead(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(null, "All notifications marked as read!"));
    }
}
