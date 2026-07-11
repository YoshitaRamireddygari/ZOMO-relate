package com.relate.backend.controller;

import com.relate.backend.dto.ImageRequest;
import com.relate.backend.dto.ProfileDTO;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;
    private final com.relate.backend.service.ImageStorageService imageStorageService;

    @Autowired
    public ProfileController(ProfileService profileService, com.relate.backend.service.ImageStorageService imageStorageService) {
        this.profileService = profileService;
        this.imageStorageService = imageStorageService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<ProfileDTO>> getMyProfile(Principal principal) {
        ProfileDTO profileDTO = profileService.getProfileByUsername(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(profileDTO, "Profile retrieved successfully!"));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<ProfileDTO>> getUserProfile(@PathVariable Long userId) {
        ProfileDTO profileDTO = profileService.getProfileByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(profileDTO, "User profile retrieved successfully!"));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<ProfileDTO>> updateMyProfile(Principal principal, @Valid @RequestBody ProfileDTO profileDTO) {
        ProfileDTO updatedProfile = profileService.updateProfile(principal.getName(), profileDTO);
        return ResponseEntity.ok(ApiResponse.success(updatedProfile, "Profile updated successfully!"));
    }

    @PostMapping(value = "/image", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ProfileDTO>> uploadProfileImage(
            Principal principal, 
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file
    ) {
        String imageUrl = imageStorageService.uploadImage(file);
        ProfileDTO updatedProfile = profileService.updateProfilePicture(principal.getName(), imageUrl);
        return ResponseEntity.ok(ApiResponse.success(updatedProfile, "Profile picture uploaded successfully!"));
    }

    @DeleteMapping("/image")
    public ResponseEntity<ApiResponse<ProfileDTO>> deleteProfileImage(Principal principal) {
        ProfileDTO updatedProfile = profileService.deleteProfilePicture(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(updatedProfile, "Profile picture removed successfully!"));
    }
}
