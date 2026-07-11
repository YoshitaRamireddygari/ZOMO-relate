package com.relate.backend.repository;

import com.relate.backend.entity.BlockedUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BlockedUserRepository extends JpaRepository<BlockedUser, Long> {
    List<BlockedUser> findByUsername(String username);
    Boolean existsByUsernameAndBlockedUsername(String username, String blockedUsername);
    Optional<BlockedUser> findByUsernameAndBlockedUsername(String username, String blockedUsername);
    void deleteByUsername(String username);
    void deleteByBlockedUsername(String blockedUsername);
}
