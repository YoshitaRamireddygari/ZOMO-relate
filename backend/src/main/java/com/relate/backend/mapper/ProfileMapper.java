package com.relate.backend.mapper;

import com.relate.backend.dto.ProfileDTO;
import com.relate.backend.entity.Profile;
import com.relate.backend.entity.RelationshipCategory;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

public class ProfileMapper {

    public static ProfileDTO toDTO(Profile profile) {
        if (profile == null) {
            return null;
        }

        ProfileDTO dto = new ProfileDTO();
        dto.setId(profile.getId());
        dto.setName(profile.getName());
        dto.setAge(profile.getAge());
        dto.setGender(profile.getGender());
        dto.setProfilePicture(profile.getProfilePicture());
        dto.setBio(profile.getBio());
        dto.setInterests(profile.getInterests() != null ? new ArrayList<>(profile.getInterests()) : new ArrayList<>());
        
        Set<String> communityIds = new HashSet<>();
        if (profile.getCommunities() != null) {
            communityIds = profile.getCommunities().stream()
                    .map(RelationshipCategory::getId)
                    .collect(Collectors.toSet());
        }
        dto.setCommunities(communityIds);

        return dto;
    }

    public static void updateEntity(ProfileDTO dto, Profile profile) {
        if (dto == null || profile == null) {
            return;
        }

        if (dto.getName() != null) {
            profile.setName(dto.getName());
        }
        if (dto.getAge() != null) {
            profile.setAge(dto.getAge());
        }
        if (dto.getGender() != null) {
            profile.setGender(dto.getGender());
        }
        if (dto.getProfilePicture() != null) {
            profile.setProfilePicture(dto.getProfilePicture());
        }
        if (dto.getBio() != null) {
            profile.setBio(dto.getBio());
        }
        if (dto.getInterests() != null) {
            profile.setInterests(new ArrayList<>(dto.getInterests()));
        }
        // Relationship category associations will be updated inside profile service directly via db lookup
    }
}
