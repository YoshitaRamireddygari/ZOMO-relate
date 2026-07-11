package com.relate.backend.repository;

import com.relate.backend.entity.Connection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConnectionRepository extends JpaRepository<Connection, String> {
    @Query("SELECT c FROM Connection c JOIN c.usernames u WHERE u = :username")
    List<Connection> findByUsername(@Param("username") String username);
}
