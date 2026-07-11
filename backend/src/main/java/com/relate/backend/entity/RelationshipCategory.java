package com.relate.backend.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "relationship_categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RelationshipCategory {

    @Id
    private String id; // e.g. "platonic", "situationship", "sneakylink"

    private String name;
    private String description;
    private String color;
    private String emoji;
}
