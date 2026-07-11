package com.relate.backend.controller;

import com.relate.backend.dto.ProfileDTO;
import com.relate.backend.response.ApiResponse;
import com.relate.backend.service.CommunityMemberService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.RequestParam;

import java.security.Principal;

@RestController
@RequestMapping("/api/community")
public class CommunityMemberController {

    private final CommunityMemberService memberService;

    @Autowired
    public CommunityMemberController(CommunityMemberService memberService) {
        this.memberService = memberService;
    }

    @GetMapping("/{id}/members")
    public ResponseEntity<ApiResponse<Page<ProfileDTO>>> getCommunityMembers(
            Principal principal, 
            @PathVariable("id") String communityId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size);
        Page<ProfileDTO> membersPage = memberService.getMembersInCommunity(principal.getName(), communityId, pageable);
        return ResponseEntity.ok(ApiResponse.success(membersPage, "Members of community " + communityId + " retrieved successfully!"));
    }
}
