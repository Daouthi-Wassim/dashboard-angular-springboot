package com.redboost.invoicing.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * DTO for Quote responses
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuoteResponseDTO {

    private Long id;
    private String quoteNumber;
    private LocalDate issueDate;
    private LocalDate validUntil;
    private Long companyId;
    private String companyName;
    private Long clientId;
    private String clientName;
    private List<ItemDTO> items;
    private BigDecimal subtotal;
    private BigDecimal discountPercentage;
    private BigDecimal discountAmount;
    private BigDecimal totalVat;
    private BigDecimal totalAmount;
    private String status;
    private String terms;
    private String notes;
    private Boolean isExpired;
}
