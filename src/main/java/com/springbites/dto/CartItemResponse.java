package com.springbites.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class CartItemResponse {

    private Long productId;
    private String productName;
    private String imageKey;
    private BigDecimal price;
    private Integer quantity;
    private Integer stock;
    private boolean available;
}
