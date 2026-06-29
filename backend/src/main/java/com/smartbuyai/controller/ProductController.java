package com.smartbuyai.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.smartbuyai.entity.Product;
import com.smartbuyai.service.ProductService;

@RestController
@RequestMapping("/api/products")
@CrossOrigin("*")
public class ProductController {

    private final ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping
    public List<Product> getProducts() {
        return service.getAllProducts();
    }

    @GetMapping("/search")
    public List<Product> searchProducts(
            @RequestParam(value = "query", required = false) String query,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "maxPrice", required = false) Double maxPrice) {
        return service.searchProducts(query, category, maxPrice);
    }

    @PostMapping
    public Product save(@RequestBody Product product) {
        return service.save(product);
    }

}
