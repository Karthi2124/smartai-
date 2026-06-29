package com.smartbuyai.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.smartbuyai.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("SELECT p FROM Product p WHERE " +
           "(:query IS NULL OR :query = '' OR LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:category IS NULL OR :category = '' OR LOWER(p.category) = LOWER(:category)) AND " +
           "(:maxPrice IS NULL OR p.amazonPrice <= :maxPrice OR p.flipkartPrice <= :maxPrice OR p.cromaPrice <= :maxPrice)")
    List<Product> searchProducts(@Param("query") String query, 
                                 @Param("category") String category, 
                                 @Param("maxPrice") Double maxPrice);
}

