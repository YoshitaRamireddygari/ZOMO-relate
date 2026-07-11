package com.relate.backend.serviceImpl;

import com.relate.backend.entity.BlockedUser;
import com.relate.backend.entity.Connection;
import com.relate.backend.entity.ConnectionRequest;
import com.relate.backend.entity.Report;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.repository.*;
import com.relate.backend.service.SafetyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SafetyServiceImpl implements SafetyService {

    private final BlockedUserRepository blockedUserRepository;
    private final ReportRepository reportRepository;
    private final UserRepository userRepository;
    private final ConnectionRequestRepository requestRepository;
    private final ConnectionRepository connectionRepository;
    private final ChatMessageRepository chatMessageRepository;

    @Autowired
    public SafetyServiceImpl(BlockedUserRepository blockedUserRepository,
                             ReportRepository reportRepository,
                             UserRepository userRepository,
                             ConnectionRequestRepository requestRepository,
                             ConnectionRepository connectionRepository,
                             ChatMessageRepository chatMessageRepository) {
        this.blockedUserRepository = blockedUserRepository;
        this.reportRepository = reportRepository;
        this.userRepository = userRepository;
        this.requestRepository = requestRepository;
        this.connectionRepository = connectionRepository;
        this.chatMessageRepository = chatMessageRepository;
    }

    @Override
    @Transactional
    public void blockUser(String username, String blockedUsername) {
        String u = username.toLowerCase().trim();
        String bu = blockedUsername.toLowerCase().trim();

        if (u.equalsIgnoreCase(bu)) {
            throw new BadRequestException("You cannot block yourself!");
        }

        // Verify users exist
        if (!userRepository.existsByUsername(bu)) {
            throw new ResourceNotFoundException("User not found: " + blockedUsername);
        }

        // Check if already blocked
        if (blockedUserRepository.existsByUsernameAndBlockedUsername(u, bu)) {
            return; // Already blocked, do nothing
        }

        // Save block record
        BlockedUser blockRecord = new BlockedUser();
        blockRecord.setUsername(u);
        blockRecord.setBlockedUsername(bu);
        blockedUserRepository.save(blockRecord);

        // --- SAFETY ISOLATION ENFORCEMENT ---
        // 1. Purge connection requests
        requestRepository.findBetweenUsers(u, bu).ifPresent(requestRepository::delete);

        // 2. Purge active connections and chats
        List<Connection> userConnections = connectionRepository.findByUsername(u);
        for (Connection conn : userConnections) {
            if (conn.getUsernames().contains(bu)) {
                chatMessageRepository.deleteByConnectionId(conn.getId());
                connectionRepository.delete(conn);
            }
        }
    }

    @Override
    @Transactional
    public void unblockUser(String username, String blockedUsername) {
        String u = username.toLowerCase().trim();
        String bu = blockedUsername.toLowerCase().trim();

        BlockedUser record = blockedUserRepository.findByUsernameAndBlockedUsername(u, bu)
                .orElseThrow(() -> new ResourceNotFoundException("Block record not found between " + username + " and " + blockedUsername));

        blockedUserRepository.delete(record);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BlockedUser> getBlockedUsers(String username) {
        return blockedUserRepository.findByUsername(username.toLowerCase().trim());
    }

    @Override
    @Transactional
    public Report reportUser(String reportedBy, String reportedUser, String reason) {
        String rb = reportedBy.toLowerCase().trim();
        String ru = reportedUser.toLowerCase().trim();

        if (rb.equalsIgnoreCase(ru)) {
            throw new BadRequestException("You cannot report yourself!");
        }

        if (!userRepository.existsByUsername(ru)) {
            throw new ResourceNotFoundException("User not found: " + reportedUser);
        }

        Report report = new Report();
        report.setReportedBy(rb);
        report.setReportedUser(ru);
        report.setReason(reason);
        report.setTimestamp(LocalDateTime.now());

        return reportRepository.save(report);
    }

    @Override
    @Transactional(readOnly = true)
    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    @Override
    @Transactional
    public void deleteReport(Long reportId) {
        if (!reportRepository.existsById(reportId)) {
            throw new ResourceNotFoundException("Report not found for ID: " + reportId);
        }
        reportRepository.deleteById(reportId);
    }
}
