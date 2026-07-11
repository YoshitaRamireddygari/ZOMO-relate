package com.relate.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionRequestDTO {
    private Long id;
    private String fromUsername;
    private String fromName;
    private String fromProfilePicture;
    private String communityId;
    private LocalDateTime timestamp;
}
