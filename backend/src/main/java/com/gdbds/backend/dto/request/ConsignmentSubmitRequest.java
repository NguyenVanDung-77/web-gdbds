package com.gdbds.backend.dto.request;

import java.math.BigDecimal;

import org.springframework.web.multipart.MultipartFile;

import com.gdbds.backend.enums.Direction;
import com.gdbds.backend.enums.FurnitureStatus;
import com.gdbds.backend.enums.LegalStatus;
import com.gdbds.backend.enums.TransactionType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ConsignmentSubmitRequest {

    @NotBlank
    @Size(max = 150)
    private String fullName;

    @NotBlank
    @Size(max = 20)
    private String phone;

    @Email
    @Size(max = 150)
    private String email;

    @NotBlank
    @Size(max = 255)
    private String title;

    @NotNull
    private TransactionType transactionType;

    @NotNull
    private Long propertyTypeId;

    private Long projectId;

    @Size(max = 500)
    private String address;

    private BigDecimal expectedPrice;

    private BigDecimal area;

    private Integer bedrooms;

    private Integer bathrooms;

    private Direction direction;

    private FurnitureStatus furnitureStatus;

    private LegalStatus legalStatus;

    private String description;

    private MultipartFile[] files;
}