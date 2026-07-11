package com.relate.backend.service;

import com.relate.backend.entity.BlockedUser;
import com.relate.backend.entity.Report;

import java.util.List;

public interface SafetyService {
    void blockUser(String username, String blockedUsername);
    void unblockUser(String username, String blockedUsername);
    List<BlockedUser> getBlockedUsers(String username);
    Report reportUser(String reportedBy, String reportedUser, String reason);
    List<Report> getAllReports();
    void deleteReport(Long reportId);
}
