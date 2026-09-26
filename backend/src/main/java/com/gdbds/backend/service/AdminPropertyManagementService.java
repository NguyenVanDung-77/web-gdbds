package com.gdbds.backend.service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.request.PropertyStatusUpdateRequest;
import com.gdbds.backend.dto.response.PropertyModerationResponse;
import com.gdbds.backend.entity.Property;
import com.gdbds.backend.entity.User;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.exception.BadRequestException;
import com.gdbds.backend.exception.ResourceNotFoundException;
import com.gdbds.backend.repository.PropertyRepository;

@Service
public class AdminPropertyManagementService {

    private final PropertyRepository propertyRepository;
    private final UserService userService;

    public AdminPropertyManagementService(
            PropertyRepository propertyRepository,
            UserService userService
    ) {

        this.propertyRepository =
                propertyRepository;

        this.userService =
                userService;
    }

    // =====================================================
    // STATUS
    // =====================================================

    @Transactional
    public PropertyModerationResponse updateStatus(
            Long id,
            PropertyStatusUpdateRequest request
    ) {

        Property property =
                findProperty(id);

        validateStatus(
                property,
                request.status()
        );

        property.setStatus(
                request.status()
        );

        return toResponse(
                propertyRepository.save(property)
        );
    }

    // =====================================================
    // VERIFY
    // =====================================================

    @Transactional
    public PropertyModerationResponse verify(
            Long id
    ) {

        Property property =
                findProperty(id);

        User admin =
                userService
                        .getCurrentUserEntity();

        property.setVerified(true);

        property.setVerifiedAt(
                LocalDateTime.now()
        );

        property.setVerifiedBy(
                admin
        );

        return toResponse(
                propertyRepository.save(property)
        );
    }

    // =====================================================
    // UNVERIFY
    // =====================================================

    @Transactional
    public PropertyModerationResponse unverify(
            Long id
    ) {

        Property property =
                findProperty(id);

        property.setVerified(false);
        property.setVerifiedAt(null);
        property.setVerifiedBy(null);

        return toResponse(
                propertyRepository.save(property)
        );
    }

    // =====================================================
    // FIND
    // =====================================================

    private Property findProperty(
            Long id
    ) {

        Property property =
                propertyRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Không tìm thấy BĐS có id = "
                                                + id
                                )
                        );

        if (
                property.getDeletedAt()
                        != null
        ) {

            throw new ResourceNotFoundException(
                    "BĐS đã bị xóa"
            );
        }

        return property;
    }

    // =====================================================
    // STATUS VALIDATION
    // =====================================================

    private void validateStatus(
            Property property,
            PropertyStatus newStatus
    ) {

        /*
         * BĐS bán không thể có trạng thái RENTED.
         */
        if (
                property.getTransactionType()
                        == TransactionType.SALE
                        &&
                newStatus
                        == PropertyStatus.RENTED
        ) {

            throw new BadRequestException(
                    "BĐS bán không thể chuyển sang trạng thái RENTED"
            );
        }

        /*
         * BĐS cho thuê không thể có trạng thái SOLD.
         */
        if (
                property.getTransactionType()
                        == TransactionType.RENT
                        &&
                newStatus
                        == PropertyStatus.SOLD
        ) {

            throw new BadRequestException(
                    "BĐS cho thuê không thể chuyển sang trạng thái SOLD"
            );
        }
    }

    // =====================================================
    // RESPONSE
    // =====================================================

    private PropertyModerationResponse toResponse(
            Property property
    ) {

        Long verifiedById = null;
        String verifiedByName = null;

        if (
                property.getVerifiedBy()
                        != null
        ) {

            verifiedById =
                    property
                            .getVerifiedBy()
                            .getId();

            verifiedByName =
                    property
                            .getVerifiedBy()
                            .getFullName();
        }

        return new PropertyModerationResponse(

                property.getId(),

                property.getCode(),

                property.getTitle(),

                property.getStatus(),

                property.getVerified(),

                property.getVerifiedAt(),

                verifiedById,

                verifiedByName
        );
    }
}