package com.relate.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProfileDTO {
    private Long id;
    private String name;
    private Integer age;
    private String gender;
    private String profilePicture;
    private String bio;
    private List<String> interests;
    private Set<String> communities; // Set of Category IDs (e.g. "platonic", "situationship")
}
