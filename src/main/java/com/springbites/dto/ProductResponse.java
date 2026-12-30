package com.springbites.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class ProductResponse {

    private Long id;
    private String name;
    private String description;
    private String imageKey;
    private boolean vegetarian;
    private BigDecimal price;
    private int stock;
    private Long categoryId;
    private String categoryName;
    private Long brandId;
    private String brandName;
}
