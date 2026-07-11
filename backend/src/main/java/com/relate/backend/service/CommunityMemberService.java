package com.relate.backend.service;

import com.relate.backend.dto.ProfileDTO;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CommunityMemberService {
    Page<ProfileDTO> getMembersInCommunity(String username, String communityId, Pageable pageable);
}
