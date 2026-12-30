package com.springbites.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

// No userId here: the server knows the user from the JWT
@Data
public class AddToCartRequest {

    @NotNull(message = "Product id is required")
    private Long productId;

    @Min(value = 1, message = "Quantity must be at least 1")
    @Max(value = 20, message = "You can add at most 20 at a time")
    private int quantity;
}
