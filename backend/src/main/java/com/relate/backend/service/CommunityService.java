package com.relate.backend.service;

import com.relate.backend.entity.RelationshipCategory;

import java.util.List;
import java.util.Set;

public interface CommunityService {
    List<RelationshipCategory> getAllCommunities();
    Set<String> getMyCommunities(String username);
    Set<String> joinCommunity(String username, String communityId);
    Set<String> leaveCommunity(String username, String communityId);
    Set<String> updateMyCommunities(String username, Set<String> communityIds);
}
