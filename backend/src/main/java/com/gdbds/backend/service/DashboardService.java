package com.gdbds.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.gdbds.backend.dto.response.DashboardResponse;
import com.gdbds.backend.enums.ConsignmentStatus;
import com.gdbds.backend.enums.InquiryStatus;
import com.gdbds.backend.enums.PropertyStatus;
import com.gdbds.backend.enums.RecordStatus;
import com.gdbds.backend.enums.Role;
import com.gdbds.backend.enums.TransactionType;
import com.gdbds.backend.enums.UserStatus;
import com.gdbds.backend.repository.ConsignmentRepository;
import com.gdbds.backend.repository.FavoriteRepository;
import com.gdbds.backend.repository.InquiryRepository;
import com.gdbds.backend.repository.ProjectRepository;
import com.gdbds.backend.repository.PropertyRepository;
import com.gdbds.backend.repository.UserRepository;

@Service
public class DashboardService {

    private final PropertyRepository propertyRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;

    private final InquiryRepository inquiryRepository;
    private final ConsignmentRepository consignmentRepository;
    private final FavoriteRepository favoriteRepository;

    public DashboardService(

            PropertyRepository propertyRepository,

            ProjectRepository projectRepository,

            UserRepository userRepository,

            InquiryRepository inquiryRepository,

            ConsignmentRepository consignmentRepository,

            FavoriteRepository favoriteRepository
    ) {

        this.propertyRepository =
                propertyRepository;

        this.projectRepository =
                projectRepository;

        this.userRepository =
                userRepository;

        this.inquiryRepository =
                inquiryRepository;

        this.consignmentRepository =
                consignmentRepository;

        this.favoriteRepository =
                favoriteRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard() {

        long totalProperties =
                propertyRepository
                        .countByDeletedAtIsNull();

        long saleProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndTransactionType(
                                TransactionType.SALE
                        );

        long rentProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndTransactionType(
                                TransactionType.RENT
                        );

        long availableProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndStatus(
                                PropertyStatus.AVAILABLE
                        );

        long reservedProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndStatus(
                                PropertyStatus.RESERVED
                        );

        long soldProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndStatus(
                                PropertyStatus.SOLD
                        );

        long rentedProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndStatus(
                                PropertyStatus.RENTED
                        );

        long hiddenProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndStatus(
                                PropertyStatus.HIDDEN
                        );

        long verifiedProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndVerifiedTrue();

        long unverifiedProperties =
                propertyRepository
                        .countByDeletedAtIsNullAndVerifiedFalse();

        long totalProjects =
                projectRepository.count();

        long activeProjects =
                projectRepository
                        .countByStatus(
                                RecordStatus.ACTIVE
                        );

        long totalUsers =
                userRepository.count();

        long activeUsers =
                userRepository
                        .countByStatus(
                                UserStatus.ACTIVE
                        );

        long totalAgents =
                userRepository
                        .countByRole(
                                Role.AGENT
                        );

        long totalInquiries =
                inquiryRepository.count();

        long newInquiries =
                inquiryRepository
                        .countByStatus(
                                InquiryStatus.NEW
                        );

        long totalConsignments =
                consignmentRepository.count();

        long newConsignments =
                consignmentRepository
                        .countByStatus(
                                ConsignmentStatus.NEW
                        );

        long verifiedConsignments =
                consignmentRepository
                        .countByStatus(
                                ConsignmentStatus.VERIFIED
                        );

        long totalFavorites =
                favoriteRepository.count();

        return new DashboardResponse(

                totalProperties,

                saleProperties,

                rentProperties,

                availableProperties,

                reservedProperties,

                soldProperties,

                rentedProperties,

                hiddenProperties,

                verifiedProperties,

                unverifiedProperties,

                totalProjects,

                activeProjects,

                totalUsers,

                activeUsers,

                totalAgents,

                totalInquiries,

                newInquiries,

                totalConsignments,

                newConsignments,

                verifiedConsignments,

                totalFavorites
        );
    }
}