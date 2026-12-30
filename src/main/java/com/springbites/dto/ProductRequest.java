package com.springbites.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductRequest {

    @NotBlank(message = "Product name is required")
    @Size(max = 100, message = "Product name is too long")
    private String name;

    @Size(max = 250, message = "Description is too long")
    private String description;

    @Size(max = 50, message = "Image key is too long")
    private String imageKey;

    private boolean vegetarian = true;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be more than zero")
    @Digits(integer = 6, fraction = 2, message = "Price can have at most 2 decimal places")
    private BigDecimal price;

    @Min(value = 0, message = "Stock cannot be negative")
    private int stock;

    @NotNull(message = "Category id is required")
    private Long categoryId;

    @NotNull(message = "Brand id is required")
    private Long brandId;
}
