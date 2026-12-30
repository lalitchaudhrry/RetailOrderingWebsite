package com.springbites.controller;

import com.springbites.dto.BrandResponse;
import com.springbites.dto.CategoryResponse;
import com.springbites.dto.ProductResponse;
import com.springbites.service.BrandService;
import com.springbites.service.CategoryService;
import com.springbites.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Read-only menu, open to everyone. Changes go through AdminController. */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogController {

    private final ProductService productService;
    private final CategoryService categoryService;
    private final BrandService brandService;

    @GetMapping("/products")
    public List<ProductResponse> getAllProducts() {
        return productService.getAllProducts();
    }

    @GetMapping("/products/{id}")
    public ProductResponse getProductById(@PathVariable Long id) {
        return productService.getProductById(id);
    }

    @GetMapping("/categories")
    public List<CategoryResponse> getAllCategories() {
        return categoryService.getAllCategories();
    }

    @GetMapping("/brands")
    public List<BrandResponse> getAllBrands() {
        return brandService.getAllBrands();
    }
}
