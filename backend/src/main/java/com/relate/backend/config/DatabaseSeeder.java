package com.relate.backend.config;

import com.relate.backend.entity.RelationshipCategory;
import com.relate.backend.repository.RelationshipCategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final RelationshipCategoryRepository categoryRepository;

    @Autowired
    public DatabaseSeeder(RelationshipCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        if (categoryRepository.count() == 0) {
            List<RelationshipCategory> defaultCategories = Arrays.asList(
                new RelationshipCategory(
                    "platonic",
                    "Platonic Relationship",
                    "Looking for close friendships and platonic connections without romantic expectations.",
                    "#7b2cbf",
                    "🤝"
                ),
                new RelationshipCategory(
                    "situationship",
                    "Situationship",
                    "For dynamic partnerships that are more than a friendship but not quite a formal commitment.",
                    "#ff3b6b",
                    "🤫"
                ),
                new RelationshipCategory(
                    "textationship",
                    "Textationship",
                    "Connections built primarily or solely on text messaging and virtual online conversations.",
                    "#00f5d4",
                    "📱"
                ),
                new RelationshipCategory(
                    "sneakylink",
                    "Sneaky Link",
                    "For casual, private, and spontaneous encounters.",
                    "#ffc300",
                    "🔗"
                ),
                new RelationshipCategory(
                    "pure",
                    "Pure Relationship",
                    "Traditional, long-term romantic relationships seeking commitment and marriage intent.",
                    "#d90429",
                    "❤️"
                ),
                new RelationshipCategory(
                    "microship",
                    "Microship",
                    "Short-term, focused mini-relationships to explore immediate compatibilities.",
                    "#a2d2ff",
                    "⚡"
                )
            );
            categoryRepository.saveAll(defaultCategories);
            System.out.println(">> MySQL Database seeded with 6 relationship category communities!");
        }
    }
}
