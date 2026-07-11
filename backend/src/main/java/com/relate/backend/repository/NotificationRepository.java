package com.relate.backend.repository;

import com.relate.backend.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUsernameOrderByTimestampDesc(String username);
    long countByUsernameAndReadFalse(String username);
    void deleteByUsername(String username);
}
