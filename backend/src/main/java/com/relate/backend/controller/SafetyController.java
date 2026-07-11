package com.relate.backend.controller;

import com.relate.backend.entity.BlockedUser;
import com.relate.backend.entity.Report;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.SafetyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/safety")
public class SafetyController {

    private final SafetyService safetyService;

    @Autowired
    public SafetyController(SafetyService safetyService) {
        this.safetyService = safetyService;
    }

    @PostMapping("/block")
    public ResponseEntity<ApiResponse<String>> blockUser(Principal principal, @RequestParam String blockedUsername) {
        safetyService.blockUser(principal.getName(), blockedUsername);
        return ResponseEntity.ok(ApiResponse.success(null, "User blocked successfully!"));
    }

    @DeleteMapping("/unblock")
    public ResponseEntity<ApiResponse<String>> unblockUser(Principal principal, @RequestParam String blockedUsername) {
        safetyService.unblockUser(principal.getName(), blockedUsername);
        return ResponseEntity.ok(ApiResponse.success(null, "User unblocked successfully!"));
    }

    @GetMapping("/blocked")
    public ResponseEntity<ApiResponse<List<BlockedUser>>> getBlockedUsers(Principal principal) {
        List<BlockedUser> blocked = safetyService.getBlockedUsers(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(blocked, "Blocked users retrieved successfully!"));
    }

    @PostMapping("/report")
    public ResponseEntity<ApiResponse<Report>> reportUser(Principal principal,
                                                          @RequestParam String reportedUser,
                                                          @RequestParam String reason) {
        Report report = safetyService.reportUser(principal.getName(), reportedUser, reason);
        return ResponseEntity.ok(ApiResponse.success(report, "Report submitted successfully!"));
    }
}
