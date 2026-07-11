package com.relate.backend.serviceImpl;

import com.relate.backend.entity.Profile;
import com.relate.backend.entity.RelationshipCategory;
import com.relate.backend.entity.User;
import com.relate.backend.exception.ResourceNotFoundException;
import com.relate.backend.repository.ProfileRepository;
import com.relate.backend.repository.RelationshipCategoryRepository;
import com.relate.backend.repository.UserRepository;
import com.relate.backend.service.CommunityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class CommunityServiceImpl implements CommunityService {

    private final RelationshipCategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    @Autowired
    public CommunityServiceImpl(RelationshipCategoryRepository categoryRepository,
                                UserRepository userRepository,
                                ProfileRepository profileRepository) {
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<RelationshipCategory> getAllCommunities() {
        return categoryRepository.findAll();
    }

    @Override
    @Transactional(readOnly = true)
    public Set<String> getMyCommunities(String username) {
        Profile profile = getProfileByUsername(username);
        return profile.getCommunities().stream()
                .map(RelationshipCategory::getId)
                .collect(Collectors.toSet());
    }

    @Override
    @Transactional
    public Set<String> joinCommunity(String username, String communityId) {
        Profile profile = getProfileByUsername(username);
        RelationshipCategory category = categoryRepository.findById(communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found: " + communityId));

        profile.getCommunities().add(category);
        profileRepository.save(profile);

        return profile.getCommunities().stream()
                .map(RelationshipCategory::getId)
                .collect(Collectors.toSet());
    }

    @Override
    @Transactional
    public Set<String> leaveCommunity(String username, String communityId) {
        Profile profile = getProfileByUsername(username);
        RelationshipCategory category = categoryRepository.findById(communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found: " + communityId));

        profile.getCommunities().remove(category);
        profileRepository.save(profile);

        return profile.getCommunities().stream()
                .map(RelationshipCategory::getId)
                .collect(Collectors.toSet());
    }

    @Override
    @Transactional
    public Set<String> updateMyCommunities(String username, Set<String> communityIds) {
        Profile profile = getProfileByUsername(username);
        
        List<RelationshipCategory> targetCategories = categoryRepository.findAllById(communityIds);
        
        profile.setCommunities(new HashSet<>(targetCategories));
        profileRepository.save(profile);

        return profile.getCommunities().stream()
                .map(RelationshipCategory::getId)
                .collect(Collectors.toSet());
    }

    private Profile getProfileByUsername(String username) {
        User user = userRepository.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        
        Profile profile = user.getProfile();
        if (profile == null) {
            throw new ResourceNotFoundException("Profile not found for user: " + username);
        }
        return profile;
    }
}
