package com.relate.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "connections")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Connection {

    @Id
    private String id; // e.g. "conn_1a2b3c"

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "connection_usernames", joinColumns = @JoinColumn(name = "connection_id"))
    @Column(name = "username")
    private List<String> usernames = new ArrayList<>();

    private LocalDateTime timestamp = LocalDateTime.now();

    @Column(nullable = false)
    private String communityId;
}
