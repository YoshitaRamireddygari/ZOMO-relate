package com.relate.backend.serviceImpl;

import com.relate.backend.dto.ProfileDTO;
import com.relate.backend.entity.Profile;
import com.relate.backend.mapper.ProfileMapper;
import com.relate.backend.repository.BlockedUserRepository;
import com.relate.backend.repository.ProfileRepository;
import com.relate.backend.service.CommunityMemberService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class CommunityMemberServiceImpl implements CommunityMemberService {

    private final ProfileRepository profileRepository;

    @Autowired
    public CommunityMemberServiceImpl(ProfileRepository profileRepository) {
        this.profileRepository = profileRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ProfileDTO> getMembersInCommunity(String username, String communityId, Pageable pageable) {
        Page<Profile> membersPage = profileRepository.findCommunityMembersPageable(
                communityId, 
                username.toLowerCase().trim(), 
                pageable
        );
        return membersPage.map(ProfileMapper::toDTO);
    }
}
