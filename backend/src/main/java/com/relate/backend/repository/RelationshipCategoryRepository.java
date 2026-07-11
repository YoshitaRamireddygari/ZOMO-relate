package com.relate.backend.repository;

import com.relate.backend.entity.RelationshipCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RelationshipCategoryRepository extends JpaRepository<RelationshipCategory, String> {
}
