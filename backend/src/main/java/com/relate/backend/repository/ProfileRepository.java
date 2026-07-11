package com.relate.backend.repository;

import com.relate.backend.entity.Profile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

@Repository
public interface ProfileRepository extends JpaRepository<Profile, Long> {
    @Query("SELECT p FROM Profile p JOIN p.communities c WHERE c.id = :communityId")
    List<Profile> findByCommunityId(@Param("communityId") String communityId);

    @Query("SELECT p FROM Profile p JOIN p.communities c WHERE c.id = :communityId " +
           "AND p.user.username != :username " +
           "AND p.user.username NOT IN (SELECT b.blockedUsername FROM BlockedUser b WHERE b.username = :username) " +
           "AND p.user.username NOT IN (SELECT b.username FROM BlockedUser b WHERE b.blockedUsername = :username)")
    Page<Profile> findCommunityMembersPageable(
            @Param("communityId") String communityId,
            @Param("username") String username,
            Pageable pageable
    );
}
