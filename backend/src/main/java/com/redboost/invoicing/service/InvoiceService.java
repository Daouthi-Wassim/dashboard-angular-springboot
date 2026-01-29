package com.redboost.invoicing.service;

import com.redboost.invoicing.dto.*;
import com.redboost.invoicing.model.*;
import com.redboost.invoicing.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Year;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing invoices with automatic numbering and calculations
 */
@Service
@RequiredArgsConstructor
@Transactional
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final CompanyRepository companyRepository;
    private final ClientRepository clientRepository;
    private final ProductRepository productRepository;

    @Value("${application.invoice.number-prefix:FAC}")
    private String invoicePrefix;

    @Value("${application.invoice.number-format:%s-%d-%05d}")
    private String invoiceNumberFormat;

    public List<InvoiceResponseDTO> getAllInvoices() {
        return invoiceRepository.findAll().stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public InvoiceResponseDTO getInvoiceById(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found with id: " + id));
        return convertToResponseDTO(invoice);
    }

    public List<InvoiceResponseDTO> getInvoicesByClient(Long clientId) {
        return invoiceRepository.findByClientId(clientId).stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<InvoiceResponseDTO> getInvoicesByStatus(String status) {
        Invoice.InvoiceStatus invoiceStatus = Invoice.InvoiceStatus.valueOf(status);
        return invoiceRepository.findByStatus(invoiceStatus).stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public InvoiceResponseDTO createInvoice(InvoiceRequestDTO requestDTO) {
        Company company = companyRepository.findById(requestDTO.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Company not found"));
        Client client = clientRepository.findById(requestDTO.getClientId())
                .orElseThrow(() -> new RuntimeException("Client not found"));

        Invoice invoice = new Invoice();
        invoice.setInvoiceNumber(generateInvoiceNumber());
        invoice.setIssueDate(requestDTO.getIssueDate());
        invoice.setDueDate(requestDTO.getDueDate());
        invoice.setCompany(company);
        invoice.setClient(client);
        invoice.setStatus(Invoice.InvoiceStatus.DRAFT);
        invoice.setPaymentTerms(requestDTO.getPaymentTerms());
        invoice.setNotes(requestDTO.getNotes());
        invoice.setQuoteReference(requestDTO.getQuoteReference());
        invoice.setDiscountPercentage(
                requestDTO.getDiscountPercentage() != null ? requestDTO.getDiscountPercentage() : BigDecimal.ZERO);

        // Add items
        for (ItemDTO itemDTO : requestDTO.getItems()) {
            InvoiceItem item = createInvoiceItem(itemDTO);
            invoice.addItem(item);
        }

        // Calculate totals
        calculateInvoiceTotals(invoice);

        Invoice savedInvoice = invoiceRepository.save(invoice);
        return convertToResponseDTO(savedInvoice);
    }

    public InvoiceResponseDTO updateInvoice(Long id, InvoiceRequestDTO requestDTO) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        if (invoice.getStatus() != Invoice.InvoiceStatus.DRAFT) {
            throw new RuntimeException("Only draft invoices can be updated");
        }

        invoice.setIssueDate(requestDTO.getIssueDate());
        invoice.setDueDate(requestDTO.getDueDate());
        invoice.setPaymentTerms(requestDTO.getPaymentTerms());
        invoice.setNotes(requestDTO.getNotes());
        invoice.setDiscountPercentage(
                requestDTO.getDiscountPercentage() != null ? requestDTO.getDiscountPercentage() : BigDecimal.ZERO);

        // Update items
        invoice.getItems().clear();
        for (ItemDTO itemDTO : requestDTO.getItems()) {
            InvoiceItem item = createInvoiceItem(itemDTO);
            invoice.addItem(item);
        }

        calculateInvoiceTotals(invoice);

        Invoice updatedInvoice = invoiceRepository.save(invoice);
        return convertToResponseDTO(updatedInvoice);
    }

    public void deleteInvoice(Long id) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        if (invoice.getStatus() != Invoice.InvoiceStatus.DRAFT) {
            throw new RuntimeException("Only draft invoices can be deleted");
        }

        invoiceRepository.delete(invoice);
    }

    public InvoiceResponseDTO updateInvoiceStatus(Long id, String status) {
        Invoice invoice = invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        invoice.setStatus(Invoice.InvoiceStatus.valueOf(status));
        Invoice updatedInvoice = invoiceRepository.save(invoice);
        return convertToResponseDTO(updatedInvoice);
    }

    private String generateInvoiceNumber() {
        int currentYear = Year.now().getValue();
        Long count = invoiceRepository.countByYear(currentYear);
        int nextNumber = count != null ? count.intValue() + 1 : 1;
        return String.format(invoiceNumberFormat, invoicePrefix, currentYear, nextNumber);
    }

    private InvoiceItem createInvoiceItem(ItemDTO itemDTO) {
        InvoiceItem item = new InvoiceItem();

        if (itemDTO.getProductId() != null) {
            Product product = productRepository.findById(itemDTO.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            item.setProduct(product);
        }

        item.setDescription(itemDTO.getDescription());
        item.setQuantity(itemDTO.getQuantity());
        item.setUnitPrice(itemDTO.getUnitPrice());
        item.setVatRate(itemDTO.getVatRate());
        item.setDiscountPercentage(
                itemDTO.getDiscountPercentage() != null ? itemDTO.getDiscountPercentage() : BigDecimal.ZERO);
        item.setLineOrder(itemDTO.getLineOrder());

        calculateItemAmounts(item);

        return item;
    }

    private void calculateItemAmounts(InvoiceItem item) {
        // Calculate subtotal before discount
        BigDecimal subtotalBeforeDiscount = item.getUnitPrice()
                .multiply(item.getQuantity())
                .setScale(2, RoundingMode.HALF_UP);

        // Apply discount
        BigDecimal discountAmount = subtotalBeforeDiscount
                .multiply(item.getDiscountPercentage())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal subtotal = subtotalBeforeDiscount.subtract(discountAmount);

        // Calculate VAT
        BigDecimal vatAmount = subtotal
                .multiply(item.getVatRate())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        // Calculate total
        BigDecimal totalAmount = subtotal.add(vatAmount);

        item.setSubtotal(subtotal);
        item.setVatAmount(vatAmount);
        item.setTotalAmount(totalAmount);
    }

    private void calculateInvoiceTotals(Invoice invoice) {
        BigDecimal subtotal = invoice.getItems().stream()
                .map(InvoiceItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalVat = invoice.getItems().stream()
                .map(InvoiceItem::getVatAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Apply global discount
        BigDecimal discountAmount = subtotal
                .multiply(invoice.getDiscountPercentage())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal subtotalAfterDiscount = subtotal.subtract(discountAmount);

        // Recalculate VAT if global discount applied
        if (invoice.getDiscountPercentage().compareTo(BigDecimal.ZERO) > 0) {
            totalVat = invoice.getItems().stream()
                    .map(item -> {
                        BigDecimal itemSubtotal = item.getSubtotal();
                        BigDecimal proportionalDiscount = itemSubtotal
                                .multiply(invoice.getDiscountPercentage())
                                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                        BigDecimal adjustedSubtotal = itemSubtotal.subtract(proportionalDiscount);
                        return adjustedSubtotal
                                .multiply(item.getVatRate())
                                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                    })
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }

        BigDecimal totalAmount = subtotalAfterDiscount.add(totalVat);

        invoice.setSubtotal(subtotal);
        invoice.setDiscountAmount(discountAmount);
        invoice.setTotalVat(totalVat);
        invoice.setTotalAmount(totalAmount);
    }

    private InvoiceResponseDTO convertToResponseDTO(Invoice invoice) {
        InvoiceResponseDTO dto = new InvoiceResponseDTO();
        dto.setId(invoice.getId());
        dto.setInvoiceNumber(invoice.getInvoiceNumber());
        dto.setIssueDate(invoice.getIssueDate());
        dto.setDueDate(invoice.getDueDate());
        dto.setCompanyId(invoice.getCompany().getId());
        dto.setCompanyName(invoice.getCompany().getName());
        dto.setClientId(invoice.getClient().getId());
        dto.setClientName(invoice.getClient().getName());
        dto.setSubtotal(invoice.getSubtotal());
        dto.setDiscountPercentage(invoice.getDiscountPercentage());
        dto.setDiscountAmount(invoice.getDiscountAmount());
        dto.setTotalVat(invoice.getTotalVat());
        dto.setTotalAmount(invoice.getTotalAmount());
        dto.setStatus(invoice.getStatus().name());
        dto.setPaymentTerms(invoice.getPaymentTerms());
        dto.setNotes(invoice.getNotes());
        dto.setQuoteReference(invoice.getQuoteReference());

        List<ItemDTO> items = invoice.getItems().stream()
                .map(this::convertItemToDTO)
                .collect(Collectors.toList());
        dto.setItems(items);

        return dto;
    }

    private ItemDTO convertItemToDTO(InvoiceItem item) {
        ItemDTO dto = new ItemDTO();
        dto.setId(item.getId());
        dto.setProductId(item.getProduct() != null ? item.getProduct().getId() : null);
        dto.setDescription(item.getDescription());
        dto.setQuantity(item.getQuantity());
        dto.setUnitPrice(item.getUnitPrice());
        dto.setVatRate(item.getVatRate());
        dto.setDiscountPercentage(item.getDiscountPercentage());
        dto.setSubtotal(item.getSubtotal());
        dto.setVatAmount(item.getVatAmount());
        dto.setTotalAmount(item.getTotalAmount());
        dto.setLineOrder(item.getLineOrder());
        return dto;
    }
}
