package com.redboost.invoicing.repository;

import com.redboost.invoicing.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Product entity
 */
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByReference(String reference);

    List<Product> findByActiveTrue();

    List<Product> findByType(Product.ProductType type);

    @Query("SELECT p FROM Product p WHERE p.active = true AND " +
            "(LOWER(p.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')) " +
            "OR LOWER(p.reference) LIKE LOWER(CONCAT('%', :searchTerm, '%')))")
    List<Product> searchActiveProducts(@Param("searchTerm") String searchTerm);

    boolean existsByReference(String reference);
}
