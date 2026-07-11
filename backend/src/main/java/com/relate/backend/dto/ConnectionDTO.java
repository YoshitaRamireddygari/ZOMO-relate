package com.relate.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionDTO {
    private String connectionId;
    private String otherUsername;
    private String otherName;
    private String otherProfilePicture;
    private String communityId;
    private LocalDateTime timestamp;
}
