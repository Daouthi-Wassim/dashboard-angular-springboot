package com.redboost.invoicing.controller;

import com.redboost.invoicing.dto.QuoteRequestDTO;
import com.redboost.invoicing.dto.QuoteResponseDTO;
import com.redboost.invoicing.service.QuoteService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller for Quote management
 */
@RestController
@RequestMapping("/api/quotes")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class QuoteController {

    private final QuoteService quoteService;

    @GetMapping
    public ResponseEntity<List<QuoteResponseDTO>> getAllQuotes() {
        return ResponseEntity.ok(quoteService.getAllQuotes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuoteResponseDTO> getQuoteById(@PathVariable Long id) {
        return ResponseEntity.ok(quoteService.getQuoteById(id));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<QuoteResponseDTO>> getQuotesByClient(@PathVariable Long clientId) {
        return ResponseEntity.ok(quoteService.getQuotesByClient(clientId));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<QuoteResponseDTO>> getQuotesByStatus(@PathVariable String status) {
        return ResponseEntity.ok(quoteService.getQuotesByStatus(status));
    }

    @PostMapping
    public ResponseEntity<QuoteResponseDTO> createQuote(@Valid @RequestBody QuoteRequestDTO requestDTO) {
        QuoteResponseDTO created = quoteService.createQuote(requestDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<QuoteResponseDTO> updateQuote(
            @PathVariable Long id,
            @Valid @RequestBody QuoteRequestDTO requestDTO) {
        return ResponseEntity.ok(quoteService.updateQuote(id, requestDTO));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuote(@PathVariable Long id) {
        quoteService.deleteQuote(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<QuoteResponseDTO> updateQuoteStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> statusUpdate) {
        String status = statusUpdate.get("status");
        return ResponseEntity.ok(quoteService.updateQuoteStatus(id, status));
    }

    @PostMapping("/{id}/send")
    public ResponseEntity<QuoteResponseDTO> sendQuote(@PathVariable Long id) {
        return ResponseEntity.ok(quoteService.updateQuoteStatus(id, "SENT"));
    }

    @PostMapping("/{id}/accept")
    public ResponseEntity<QuoteResponseDTO> acceptQuote(@PathVariable Long id) {
        return ResponseEntity.ok(quoteService.updateQuoteStatus(id, "ACCEPTED"));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<QuoteResponseDTO> rejectQuote(@PathVariable Long id) {
        return ResponseEntity.ok(quoteService.updateQuoteStatus(id, "REJECTED"));
    }
}
