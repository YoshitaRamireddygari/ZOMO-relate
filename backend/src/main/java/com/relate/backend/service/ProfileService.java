package com.relate.backend.service;

import com.relate.backend.dto.ProfileDTO;

public interface ProfileService {
    ProfileDTO getProfileByUserId(Long userId);
    ProfileDTO getProfileByUsername(String username);
    ProfileDTO updateProfile(String username, ProfileDTO profileDTO);
    ProfileDTO updateProfilePicture(String username, String imageUrl);
    ProfileDTO deleteProfilePicture(String username);
}
