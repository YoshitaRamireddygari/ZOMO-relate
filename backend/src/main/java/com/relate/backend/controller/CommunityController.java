package com.relate.backend.controller;

import com.relate.backend.entity.RelationshipCategory;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.CommunityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/communities")
public class CommunityController {

    private final CommunityService communityService;

    @Autowired
    public CommunityController(CommunityService communityService) {
        this.communityService = communityService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<RelationshipCategory>>> getAllCommunities() {
        List<RelationshipCategory> categories = communityService.getAllCommunities();
        return ResponseEntity.ok(ApiResponse.success(categories, "All communities fetched successfully!"));
    }

    @GetMapping("/my")
    public ResponseEntity<ApiResponse<Set<String>>> getMyCommunities(Principal principal) {
        Set<String> joinedIds = communityService.getMyCommunities(principal.getName());
        return ResponseEntity.ok(ApiResponse.success(joinedIds, "Joined communities retrieved successfully!"));
    }

    @PostMapping("/join")
    public ResponseEntity<ApiResponse<Set<String>>> joinCommunity(Principal principal, @RequestParam String communityId) {
        Set<String> updatedJoined = communityService.joinCommunity(principal.getName(), communityId);
        return ResponseEntity.ok(ApiResponse.success(updatedJoined, "Joined community successfully!"));
    }

    @PostMapping("/leave")
    public ResponseEntity<ApiResponse<Set<String>>> leaveCommunity(Principal principal, @RequestParam String communityId) {
        Set<String> updatedJoined = communityService.leaveCommunity(principal.getName(), communityId);
        return ResponseEntity.ok(ApiResponse.success(updatedJoined, "Left community successfully!"));
    }

    @PutMapping("/update")
    public ResponseEntity<ApiResponse<Set<String>>> updateMyCommunities(Principal principal, @RequestBody Set<String> communityIds) {
        Set<String> updatedJoined = communityService.updateMyCommunities(principal.getName(), communityIds);
        return ResponseEntity.ok(ApiResponse.success(updatedJoined, "Communities updated successfully!"));
    }
}
