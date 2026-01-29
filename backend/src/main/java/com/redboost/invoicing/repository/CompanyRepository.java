package com.redboost.invoicing.repository;

import com.redboost.invoicing.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Company entity
 */
@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findByTaxId(String taxId);

    List<Company> findByActiveTrue();

    boolean existsByTaxId(String taxId);
}
