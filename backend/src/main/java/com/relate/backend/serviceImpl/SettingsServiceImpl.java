package com.relate.backend.serviceImpl;

import com.relate.backend.entity.Connection;
import com.relate.backend.entity.User;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.repository.*;
import com.relate.backend.service.SettingsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class SettingsServiceImpl implements SettingsService {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final NotificationRepository notificationRepository;
    private final BlockedUserRepository blockedUserRepository;
    private final ReportRepository reportRepository;
    private final ConnectionRepository connectionRepository;
    private final ConnectionRequestRepository requestRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public SettingsServiceImpl(UserRepository userRepository,
                               ProfileRepository profileRepository,
                               NotificationRepository notificationRepository,
                               BlockedUserRepository blockedUserRepository,
                               ReportRepository reportRepository,
                               ConnectionRepository connectionRepository,
                               ConnectionRequestRepository requestRepository,
                               ChatMessageRepository chatMessageRepository,
                               PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.notificationRepository = notificationRepository;
        this.blockedUserRepository = blockedUserRepository;
        this.reportRepository = reportRepository;
        this.connectionRepository = connectionRepository;
        this.requestRepository = requestRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void changePassword(String username, String oldPassword, String newPassword) {
        User user = userRepository.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new BadRequestException("Old password does not match!");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void deleteAccount(String username) {
        String u = username.toLowerCase().trim();
        User user = userRepository.findByUsername(u)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        // --- CASCADING PROFILE DATA PURGE ---
        
        // 1. Purge user notifications
        notificationRepository.deleteByUsername(u);

        // 2. Purge user block lists
        blockedUserRepository.deleteByUsername(u);
        blockedUserRepository.deleteByBlockedUsername(u);

        // 3. Purge reports
        reportRepository.deleteByReportedBy(u);
        reportRepository.deleteByReportedUser(u);

        // 4. Purge requests
        requestRepository.deleteByFromUsernameOrToUsername(u, u);

        // 5. Purge connections and chats
        List<Connection> activeConns = connectionRepository.findByUsername(u);
        for (Connection conn : activeConns) {
            chatMessageRepository.deleteByConnectionId(conn.getId());
            connectionRepository.delete(conn);
        }

        // 6. Purge user profile and credentials
        if (user.getProfile() != null) {
            profileRepository.delete(user.getProfile());
        }
        
        userRepository.delete(user);
    }
}
