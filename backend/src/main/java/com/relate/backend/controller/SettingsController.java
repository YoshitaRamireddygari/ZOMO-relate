package com.relate.backend.controller;

import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.SettingsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService settingsService;

    @Autowired
    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @PutMapping("/password")
    public ResponseEntity<ApiResponse<String>> changePassword(Principal principal,
                                                              @RequestParam String oldPassword,
                                                              @RequestParam String newPassword) {
        settingsService.changePassword(principal.getName(), oldPassword, newPassword);
        return ResponseEntity.ok(ApiResponse.success(null, "Password changed successfully!"));
    }

    @DeleteMapping("/account")
    public ResponseEntity<ApiResponse<String>> deleteAccount(Principal principal) {
        settingsService.deleteAccount(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(null, "Account deleted successfully!"));
    }
}
