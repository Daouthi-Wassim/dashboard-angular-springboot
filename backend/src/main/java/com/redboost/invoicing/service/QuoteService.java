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
import java.time.Year;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing quotes with automatic numbering
 */
@Service
@RequiredArgsConstructor
@Transactional
public class QuoteService {

    private final QuoteRepository quoteRepository;
    private final CompanyRepository companyRepository;
    private final ClientRepository clientRepository;
    private final ProductRepository productRepository;

    @Value("${application.quote.number-prefix:DEV}")
    private String quotePrefix;

    @Value("${application.quote.number-format:%s-%d-%05d}")
    private String quoteNumberFormat;

    public List<QuoteResponseDTO> getAllQuotes() {
        return quoteRepository.findAll().stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public QuoteResponseDTO getQuoteById(Long id) {
        Quote quote = quoteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quote not found with id: " + id));
        return convertToResponseDTO(quote);
    }

    public List<QuoteResponseDTO> getQuotesByClient(Long clientId) {
        return quoteRepository.findByClientId(clientId).stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<QuoteResponseDTO> getQuotesByStatus(String status) {
        Quote.QuoteStatus quoteStatus = Quote.QuoteStatus.valueOf(status);
        return quoteRepository.findByStatus(quoteStatus).stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public QuoteResponseDTO createQuote(QuoteRequestDTO requestDTO) {
        Company company = companyRepository.findById(requestDTO.getCompanyId())
                .orElseThrow(() -> new RuntimeException("Company not found"));
        Client client = clientRepository.findById(requestDTO.getClientId())
                .orElseThrow(() -> new RuntimeException("Client not found"));

        Quote quote = new Quote();
        quote.setQuoteNumber(generateQuoteNumber());
        quote.setIssueDate(requestDTO.getIssueDate());
        quote.setValidUntil(requestDTO.getValidUntil());
        quote.setCompany(company);
        quote.setClient(client);
        quote.setStatus(Quote.QuoteStatus.DRAFT);
        quote.setTerms(requestDTO.getTerms());
        quote.setNotes(requestDTO.getNotes());
        quote.setDiscountPercentage(
                requestDTO.getDiscountPercentage() != null ? requestDTO.getDiscountPercentage() : BigDecimal.ZERO);

        // Add items
        for (ItemDTO itemDTO : requestDTO.getItems()) {
            QuoteItem item = createQuoteItem(itemDTO);
            quote.addItem(item);
        }

        // Calculate totals
        calculateQuoteTotals(quote);

        Quote savedQuote = quoteRepository.save(quote);
        return convertToResponseDTO(savedQuote);
    }

    public QuoteResponseDTO updateQuote(Long id, QuoteRequestDTO requestDTO) {
        Quote quote = quoteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quote not found"));

        if (quote.getStatus() != Quote.QuoteStatus.DRAFT) {
            throw new RuntimeException("Only draft quotes can be updated");
        }

        quote.setIssueDate(requestDTO.getIssueDate());
        quote.setValidUntil(requestDTO.getValidUntil());
        quote.setTerms(requestDTO.getTerms());
        quote.setNotes(requestDTO.getNotes());
        quote.setDiscountPercentage(
                requestDTO.getDiscountPercentage() != null ? requestDTO.getDiscountPercentage() : BigDecimal.ZERO);

        // Update items
        quote.getItems().clear();
        for (ItemDTO itemDTO : requestDTO.getItems()) {
            QuoteItem item = createQuoteItem(itemDTO);
            quote.addItem(item);
        }

        calculateQuoteTotals(quote);

        Quote updatedQuote = quoteRepository.save(quote);
        return convertToResponseDTO(updatedQuote);
    }

    public void deleteQuote(Long id) {
        Quote quote = quoteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quote not found"));

        if (quote.getStatus() != Quote.QuoteStatus.DRAFT) {
            throw new RuntimeException("Only draft quotes can be deleted");
        }

        quoteRepository.delete(quote);
    }

    public QuoteResponseDTO updateQuoteStatus(Long id, String status) {
        Quote quote = quoteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Quote not found"));

        quote.setStatus(Quote.QuoteStatus.valueOf(status));
        Quote updatedQuote = quoteRepository.save(quote);
        return convertToResponseDTO(updatedQuote);
    }

    private String generateQuoteNumber() {
        int currentYear = Year.now().getValue();
        Long count = quoteRepository.countByYear(currentYear);
        int nextNumber = count != null ? count.intValue() + 1 : 1;
        return String.format(quoteNumberFormat, quotePrefix, currentYear, nextNumber);
    }

    private QuoteItem createQuoteItem(ItemDTO itemDTO) {
        QuoteItem item = new QuoteItem();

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

    private void calculateItemAmounts(QuoteItem item) {
        BigDecimal subtotalBeforeDiscount = item.getUnitPrice()
                .multiply(item.getQuantity())
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal discountAmount = subtotalBeforeDiscount
                .multiply(item.getDiscountPercentage())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal subtotal = subtotalBeforeDiscount.subtract(discountAmount);

        BigDecimal vatAmount = subtotal
                .multiply(item.getVatRate())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal totalAmount = subtotal.add(vatAmount);

        item.setSubtotal(subtotal);
        item.setVatAmount(vatAmount);
        item.setTotalAmount(totalAmount);
    }

    private void calculateQuoteTotals(Quote quote) {
        BigDecimal subtotal = quote.getItems().stream()
                .map(QuoteItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalVat = quote.getItems().stream()
                .map(QuoteItem::getVatAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal discountAmount = subtotal
                .multiply(quote.getDiscountPercentage())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

        BigDecimal subtotalAfterDiscount = subtotal.subtract(discountAmount);

        if (quote.getDiscountPercentage().compareTo(BigDecimal.ZERO) > 0) {
            totalVat = quote.getItems().stream()
                    .map(item -> {
                        BigDecimal itemSubtotal = item.getSubtotal();
                        BigDecimal proportionalDiscount = itemSubtotal
                                .multiply(quote.getDiscountPercentage())
                                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                        BigDecimal adjustedSubtotal = itemSubtotal.subtract(proportionalDiscount);
                        return adjustedSubtotal
                                .multiply(item.getVatRate())
                                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                    })
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
        }

        BigDecimal totalAmount = subtotalAfterDiscount.add(totalVat);

        quote.setSubtotal(subtotal);
        quote.setDiscountAmount(discountAmount);
        quote.setTotalVat(totalVat);
        quote.setTotalAmount(totalAmount);
    }

    private QuoteResponseDTO convertToResponseDTO(Quote quote) {
        QuoteResponseDTO dto = new QuoteResponseDTO();
        dto.setId(quote.getId());
        dto.setQuoteNumber(quote.getQuoteNumber());
        dto.setIssueDate(quote.getIssueDate());
        dto.setValidUntil(quote.getValidUntil());
        dto.setCompanyId(quote.getCompany().getId());
        dto.setCompanyName(quote.getCompany().getName());
        dto.setClientId(quote.getClient().getId());
        dto.setClientName(quote.getClient().getName());
        dto.setSubtotal(quote.getSubtotal());
        dto.setDiscountPercentage(quote.getDiscountPercentage());
        dto.setDiscountAmount(quote.getDiscountAmount());
        dto.setTotalVat(quote.getTotalVat());
        dto.setTotalAmount(quote.getTotalAmount());
        dto.setStatus(quote.getStatus().name());
        dto.setTerms(quote.getTerms());
        dto.setNotes(quote.getNotes());
        dto.setIsExpired(quote.isExpired());

        List<ItemDTO> items = quote.getItems().stream()
                .map(this::convertItemToDTO)
                .collect(Collectors.toList());
        dto.setItems(items);

        return dto;
    }

    private ItemDTO convertItemToDTO(QuoteItem item) {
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
