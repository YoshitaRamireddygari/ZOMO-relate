package com.relate.backend.exception;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ErrorDetails {
    private LocalDateTime timestamp = LocalDateTime.now();
    private String message;
    private String details;
    private Map<String, String> validationErrors;

    public ErrorDetails(String message, String details) {
        this.message = message;
        this.details = details;
    }
}
