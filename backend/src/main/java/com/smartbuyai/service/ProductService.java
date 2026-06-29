package com.smartbuyai.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.smartbuyai.entity.Product;
import com.smartbuyai.repository.ProductRepository;

@Service
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    public List<Product> searchProducts(String query, String category, Double maxPrice) {
        String cleanQuery = (query != null && !query.trim().isEmpty()) ? query.trim() : null;
        String cleanCategory = (category != null && !category.trim().isEmpty() && !category.equalsIgnoreCase("All Category")) ? category.trim() : null;
        return repository.searchProducts(cleanQuery, cleanCategory, maxPrice);
    }

    public Product save(Product product) {
        return repository.save(product);
    }
}
