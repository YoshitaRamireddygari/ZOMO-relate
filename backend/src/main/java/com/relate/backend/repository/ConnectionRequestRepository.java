package com.relate.backend.repository;

import com.relate.backend.entity.ConnectionRequest;
import com.relate.backend.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConnectionRequestRepository extends JpaRepository<ConnectionRequest, Long> {
    List<ConnectionRequest> findByToUsernameAndStatus(String toUsername, RequestStatus status);
    List<ConnectionRequest> findByFromUsernameAndStatus(String fromUsername, RequestStatus status);
    
    @Query("SELECT r FROM ConnectionRequest r WHERE " +
           "(r.fromUsername = :user1 AND r.toUsername = :user2) OR " +
           "(r.fromUsername = :user2 AND r.toUsername = :user1)")
    Optional<ConnectionRequest> findBetweenUsers(@Param("user1") String user1, @Param("user2") String user2);

    void deleteByFromUsernameOrToUsername(String fromUsername, String toUsername);
}
