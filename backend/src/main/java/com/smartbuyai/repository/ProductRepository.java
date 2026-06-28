package com.smartbuyai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartbuyai.entity.Product;

public interface ProductRepository extends JpaRepository<Product, Long> {

}
