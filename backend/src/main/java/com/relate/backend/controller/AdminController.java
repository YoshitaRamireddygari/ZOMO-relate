package com.relate.backend.controller;

import com.relate.backend.dto.AnalyticsDTO;
import com.relate.backend.dto.ProfileDTO;
import com.relate.backend.entity.Report;
import com.relate.backend.entity.User;
import com.relate.backend.enums.Role;
import com.relate.backend.exception.BadRequestException;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.mapper.ProfileMapper;
import com.relate.backend.repository.*;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.SafetyService;
import com.relate.backend.service.SettingsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final ConnectionRepository connectionRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ReportRepository reportRepository;
    private final SafetyService safetyService;
    private final SettingsService settingsService;

    @Autowired
    public AdminController(UserRepository userRepository,
                           ProfileRepository profileRepository,
                           ConnectionRepository connectionRepository,
                           ChatMessageRepository chatMessageRepository,
                           ReportRepository reportRepository,
                           SafetyService safetyService,
                           SettingsService settingsService) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.connectionRepository = connectionRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.reportRepository = reportRepository;
        this.safetyService = safetyService;
        this.settingsService = settingsService;
    }

    private void verifyAdminRole(Principal principal) {
        User user = userRepository.findByUsername(principal.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + principal.getName()));
        
        if (user.getRole() != Role.ROLE_ADMIN) {
            throw new BadRequestException("Access Denied: Administrator role required!");
        }
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<AnalyticsDTO>> getDashboardAnalytics(Principal principal) {
        verifyAdminRole(principal);
        
        long usersCount = userRepository.count();
        long connectionsCount = connectionRepository.count();
        long messagesCount = chatMessageRepository.count();
        long reportsCount = reportRepository.count();

        AnalyticsDTO analytics = new AnalyticsDTO(usersCount, connectionsCount, messagesCount, reportsCount);
        return ResponseEntity.ok(ApiResponse.success(analytics, "Dashboard analytics fetched successfully!"));
    }

    @GetMapping("/reports")
    public ResponseEntity<ApiResponse<List<Report>>> getSafetyReports(Principal principal) {
        verifyAdminRole(principal);
        List<Report> reports = safetyService.getAllReports();
        return ResponseEntity.ok(ApiResponse.success(reports, "Safety reports fetched successfully!"));
    }

    @DeleteMapping("/reports/{id}")
    public ResponseEntity<ApiResponse<String>> deleteSafetyReport(Principal principal, @PathVariable Long id) {
        verifyAdminRole(principal);
        safetyService.deleteReport(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Safety report dismissed successfully!"));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<ProfileDTO>>> getAllUsers(Principal principal) {
        verifyAdminRole(principal);
        List<ProfileDTO> profiles = profileRepository.findAll().stream()
                .map(ProfileMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success(profiles, "All registered profiles fetched successfully!"));
    }

    @DeleteMapping("/users/{username}")
    public ResponseEntity<ApiResponse<String>> banUser(Principal principal, @PathVariable String username) {
        verifyAdminRole(principal);
        settingsService.deleteAccount(username);
        return ResponseEntity.ok(ApiResponse.success(null, "User " + username + " has been banned and deleted from the platform!"));
    }
}
