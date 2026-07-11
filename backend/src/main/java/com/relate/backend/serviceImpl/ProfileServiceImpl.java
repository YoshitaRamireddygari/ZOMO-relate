package com.relate.backend.serviceImpl;

import com.relate.backend.dto.ProfileDTO;
import com.relate.backend.entity.Profile;
import com.relate.backend.entity.User;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.mapper.ProfileMapper;
import com.relate.backend.repository.ProfileRepository;
import com.relate.backend.repository.UserRepository;
import com.relate.backend.service.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileServiceImpl implements ProfileService {

    private final ProfileRepository profileRepository;
    private final UserRepository userRepository;

    @Autowired
    public ProfileServiceImpl(ProfileRepository profileRepository, UserRepository userRepository) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public ProfileDTO getProfileByUserId(Long userId) {
        Profile profile = profileRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found for ID: " + userId));
        return ProfileMapper.toDTO(profile);
    }

    @Override
    @Transactional(readOnly = true)
    public ProfileDTO getProfileByUsername(String username) {
        User user = userRepository.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        
        Profile profile = user.getProfile();
        if (profile == null) {
            throw new ResourceNotFoundException("Profile not found for user: " + username);
        }
        return ProfileMapper.toDTO(profile);
    }

    @Override
    @Transactional
    public ProfileDTO updateProfile(String username, ProfileDTO profileDTO) {
        User user = userRepository.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        
        Profile profile = user.getProfile();
        if (profile == null) {
            throw new ResourceNotFoundException("Profile not found for user: " + username);
        }

        if (profileDTO.getAge() < 18) {
            throw new com.relate.backend.exception.BadRequestException("You must be 18 years or older to use RELATE!");
        }

        ProfileMapper.updateEntity(profileDTO, profile);
        Profile savedProfile = profileRepository.save(profile);
        return ProfileMapper.toDTO(savedProfile);
    }

    @Override
    @Transactional
    public ProfileDTO updateProfilePicture(String username, String imageUrl) {
        User user = userRepository.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        
        Profile profile = user.getProfile();
        if (profile == null) {
            throw new ResourceNotFoundException("Profile not found for user: " + username);
        }

        profile.setProfilePicture(imageUrl);
        Profile savedProfile = profileRepository.save(profile);
        return ProfileMapper.toDTO(savedProfile);
    }

    @Override
    @Transactional
    public ProfileDTO deleteProfilePicture(String username) {
        User user = userRepository.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        
        Profile profile = user.getProfile();
        if (profile == null) {
            throw new ResourceNotFoundException("Profile not found for user: " + username);
        }

        profile.setProfilePicture(null);
        Profile savedProfile = profileRepository.save(profile);
        return ProfileMapper.toDTO(savedProfile);
    }
}
