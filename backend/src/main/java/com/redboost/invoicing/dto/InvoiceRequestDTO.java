package com.redboost.invoicing.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * DTO for Invoice creation/update requests
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceRequestDTO {

    @NotNull(message = "Issue date is required")
    private LocalDate issueDate;

    private LocalDate dueDate;

    @NotNull(message = "Company ID is required")
    private Long companyId;

    @NotNull(message = "Client ID is required")
    private Long clientId;

    @NotEmpty(message = "At least one item is required")
    @Valid
    private List<ItemDTO> items = new ArrayList<>();

    @DecimalMin(value = "0.0", message = "Discount percentage must be 0 or greater")
    @DecimalMax(value = "100.0", message = "Discount percentage must not exceed 100")
    private BigDecimal discountPercentage;

    private String paymentTerms;
    private String notes;
    private String quoteReference;
}
