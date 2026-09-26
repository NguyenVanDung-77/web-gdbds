package com.gdbds.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.gdbds.backend.entity.Favorite;

public interface FavoriteRepository
        extends JpaRepository<Favorite, Long> {

    boolean existsByUserIdAndPropertyId(
            Long userId,
            Long propertyId
    );

    Optional<Favorite>
    findByUserIdAndPropertyId(
            Long userId,
            Long propertyId
    );

    @EntityGraph(
            attributePaths = {
                    "property",
                    "property.project",
                    "property.propertyType"
            }
    )
    List<Favorite>
    findAllByUserIdOrderByCreatedAtDesc(
            Long userId
    );
}