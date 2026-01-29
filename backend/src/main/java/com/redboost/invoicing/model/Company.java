package com.redboost.invoicing.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * Entity representing the company issuing invoices and quotes
 */
@Entity
@Table(name = "companies")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Company {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "legal_form", length = 50)
    private String legalForm; // SARL, SA, SUARL, etc.

    @Column(name = "tax_id", unique = true, length = 50)
    private String taxId; // Matricule fiscal

    @Column(name = "trade_register", length = 50)
    private String tradeRegister; // Registre de commerce

    @Column(length = 500)
    private String address;

    @Column(length = 100)
    private String city;

    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @Column(length = 50)
    private String country;

    @Column(length = 50)
    private String phone;

    @Column(length = 50)
    private String fax;

    @Column(length = 100)
    private String email;

    @Column(length = 100)
    private String website;

    @Column(name = "bank_name", length = 100)
    private String bankName;

    @Column(length = 50)
    private String rib; // Relevé d'Identité Bancaire

    @Column(name = "logo_path", length = 255)
    private String logoPath;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false)
    private Boolean active = true;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
