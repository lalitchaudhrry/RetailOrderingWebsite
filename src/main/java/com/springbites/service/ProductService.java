package com.springbites.service;

import com.springbites.dto.ProductRequest;
import com.springbites.dto.ProductResponse;
import com.springbites.entity.Brand;
import com.springbites.entity.Category;
import com.springbites.entity.Product;
import com.springbites.exception.ResourceNotFoundException;
import com.springbites.repository.BrandRepository;
import com.springbites.repository.CategoryRepository;
import com.springbites.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;

    @Transactional(readOnly = true)
    public List<ProductResponse> getAllProducts() {
        return productRepository.findByActiveTrueOrderById().stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse getProductById(Long id) {
        return mapToResponse(requireProduct(id));
    }

    public ProductResponse createProduct(ProductRequest request) {
        Product product = new Product();
        apply(request, product);
        return mapToResponse(productRepository.save(product));
    }

    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product product = requireProduct(id);
        apply(request, product);
        return mapToResponse(product);
    }

    // Soft delete: the row stays because past orders refer to it
    public void deleteProduct(Long id) {
        requireProduct(id).setActive(false);
    }

    private Product requireProduct(Long id) {
        return productRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    private void apply(ProductRequest request, Product product) {
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new ResourceNotFoundException("Brand not found"));

        product.setName(request.getName().trim());
        product.setDescription(request.getDescription());
        product.setImageKey(request.getImageKey());
        product.setVegetarian(request.isVegetarian());
        product.setPrice(request.getPrice());
        product.setStock(request.getStock());
        product.setCategory(category);
        product.setBrand(brand);
    }

    private ProductResponse mapToResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getImageKey(),
                !Boolean.FALSE.equals(product.getVegetarian()),
                product.getPrice(),
                product.getStock(),
                product.getCategory().getId(),
                product.getCategory().getName(),
                product.getBrand().getId(),
                product.getBrand().getName()
        );
    }
}
