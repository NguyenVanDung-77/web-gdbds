package com.gdbds.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.response.FavoriteResponse;
import com.gdbds.backend.dto.response.FavoriteStatusResponse;
import com.gdbds.backend.dto.response.ProjectSummaryResponse;
import com.gdbds.backend.dto.response.PropertyTypeResponse;
import com.gdbds.backend.entity.Favorite;
import com.gdbds.backend.entity.Project;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.PropertyType;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.exception.DuplicateResourceException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.FavoriteRepository;
import com.gdbds.backend.repository.PropertyRepository;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final PropertyRepository propertyRepository;
    private final UserService userService;

    public FavoriteService(
            FavoriteRepository favoriteRepository,
            PropertyRepository propertyRepository,
            UserService userService
    ) {

        this.favoriteRepository =
                favoriteRepository;

        this.propertyRepository =
                propertyRepository;

        this.userService =
                userService;
    }

    // =====================================================
    // ADD FAVORITE
    // =====================================================

    @Transactional
    public FavoriteResponse addFavorite(
            Long propertyId
    ) {

        User currentUser =
                userService
                        .getCurrentUserEntity();

        Property property =
                resolvePublicProperty(
                        propertyId
                );

        boolean alreadyExists =
                favoriteRepository
                        .existsByUserIdAndPropertyId(
                                currentUser.getId(),
                                property.getId()
                        );

        if (alreadyExists) {

            throw new DuplicateResourceException(
                    "Bất động sản này đã có trong danh sách yêu thích"
            );
        }

        Favorite favorite =
                new Favorite();

        favorite.setUser(
                currentUser
        );

        favorite.setProperty(
                property
        );

        Favorite saved =
                favoriteRepository
                        .save(favorite);

        return toResponse(saved);
    }

    // =====================================================
    // GET CURRENT USER FAVORITES
    // =====================================================

    @Transactional(readOnly = true)
    public List<FavoriteResponse> getMyFavorites() {

        User currentUser =
                userService
                        .getCurrentUserEntity();

        return favoriteRepository
                .findAllByUserIdOrderByCreatedAtDesc(
                        currentUser.getId()
                )
                .stream()

                // Không hiển thị property đã soft delete
                .filter(favorite ->
                        favorite
                                .getProperty()
                                .getDeletedAt()
                                == null
                )

                // Không hiển thị property bị HIDDEN
                .filter(favorite ->
                        favorite
                                .getProperty()
                                .getStatus()
                                != PropertyStatus.HIDDEN
                )

                .map(this::toResponse)
                .toList();
    }

    // =====================================================
    // CHECK FAVORITE
    // =====================================================

    @Transactional(readOnly = true)
    public FavoriteStatusResponse checkFavorite(
            Long propertyId
    ) {

        User currentUser =
                userService
                        .getCurrentUserEntity();

        boolean favorited =
                favoriteRepository
                        .existsByUserIdAndPropertyId(
                                currentUser.getId(),
                                propertyId
                        );

        return new FavoriteStatusResponse(
                propertyId,
                favorited
        );
    }

    // =====================================================
    // REMOVE FAVORITE
    // =====================================================

    @Transactional
    public void removeFavorite(
            Long propertyId
    ) {

        User currentUser =
                userService
                        .getCurrentUserEntity();

        Favorite favorite =
                favoriteRepository
                        .findByUserIdAndPropertyId(
                                currentUser.getId(),
                                propertyId
                        )
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Bất động sản không có trong danh sách yêu thích"
                                )
                        );

        favoriteRepository.delete(
                favorite
        );
    }

    // =====================================================
    // RESOLVE PROPERTY
    // =====================================================

    private Property resolvePublicProperty(
            Long propertyId
    ) {

        Property property =
                propertyRepository
                        .findById(propertyId)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy bất động sản có id = "
                                                + propertyId
                                )
                        );

        if (
                property.getDeletedAt()
                        != null
        ) {

            throw new ResourceNotFoundException(
                    "Bất động sản không tồn tại"
            );
        }

        if (
                property.getStatus()
                        != PropertyStatus.AVAILABLE
                        &&
                property.getStatus()
                        != PropertyStatus.RESERVED
        ) {

            throw new ResourceNotFoundException(
                    "Bất động sản hiện không khả dụng"
            );
        }

        return property;
    }

    // =====================================================
    // ENTITY -> RESPONSE
    // =====================================================

    private FavoriteResponse toResponse(
            Favorite favorite
    ) {

        Property property =
                favorite.getProperty();

        ProjectSummaryResponse
                projectResponse = null;

        if (
                property.getProject()
                        != null
        ) {

            Project project =
                    property.getProject();

            projectResponse =
                    new ProjectSummaryResponse(
                            project.getId(),
                            project.getName(),
                            project.getSlug(),
                            project.getProjectCode(),
                            project.getAddress()
                    );
        }

        PropertyType type =
                property.getPropertyType();

        PropertyTypeResponse
                propertyTypeResponse =
                new PropertyTypeResponse(
                        type.getId(),
                        type.getName(),
                        type.getSlug(),
                        type.getStatus()
                );

        return new FavoriteResponse(

                favorite.getId(),

                property.getId(),

                property.getCode(),

                property.getTitle(),

                property.getSlug(),

                property.getTransactionType(),

                property.getPrice(),

                property.getCurrency(),

                property.getArea(),

                property.getBedrooms(),

                property.getBathrooms(),

                property.getStatus(),

                property.getFeatured(),

                projectResponse,

                propertyTypeResponse,

                favorite.getCreatedAt()
        );
    }
}