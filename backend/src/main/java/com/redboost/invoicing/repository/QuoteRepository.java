package com.redboost.invoicing.repository;

import com.redboost.invoicing.model.Quote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Repository interface for Quote entity
 */
@Repository
public interface QuoteRepository extends JpaRepository<Quote, Long> {

    Optional<Quote> findByQuoteNumber(String quoteNumber);

    List<Quote> findByClientId(Long clientId);

    List<Quote> findByStatus(Quote.QuoteStatus status);

    @Query("SELECT q FROM Quote q WHERE q.issueDate BETWEEN :startDate AND :endDate ORDER BY q.issueDate DESC")
    List<Quote> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT q FROM Quote q WHERE YEAR(q.issueDate) = :year ORDER BY q.quoteNumber DESC")
    List<Quote> findByYear(@Param("year") int year);

    @Query("SELECT COUNT(q) FROM Quote q WHERE YEAR(q.issueDate) = :year")
    Long countByYear(@Param("year") int year);

    @Query("SELECT q FROM Quote q WHERE q.status NOT IN ('EXPIRED', 'CONVERTED') AND q.validUntil < :date")
    List<Quote> findExpiredQuotes(@Param("date") LocalDate date);

    boolean existsByQuoteNumber(String quoteNumber);
}
