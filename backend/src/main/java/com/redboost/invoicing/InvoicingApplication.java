package com.redboost.invoicing;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

/**
 * Main application class for Invoice and Quote Management System
 * 
 * @author RedBoost Team
 * @version 1.0.0
 */
@SpringBootApplication
@EnableJpaAuditing
public class InvoicingApplication {

    public static void main(String[] args) {
        SpringApplication.run(InvoicingApplication.class, args);
    }
}
