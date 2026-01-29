package com.redboost.invoicing.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * DTO for Invoice responses
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InvoiceResponseDTO {

    private Long id;
    private String invoiceNumber;
    private LocalDate issueDate;
    private LocalDate dueDate;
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
    private String paymentTerms;
    private String notes;
    private String quoteReference;
}
