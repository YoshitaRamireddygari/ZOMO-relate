package com.relate.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "reports")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String reportedBy;

    @Column(nullable = false)
    private String reportedUser;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String reason;

    private LocalDateTime timestamp = LocalDateTime.now();
}
