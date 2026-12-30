package com.springbites.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PlaceOrderRequest {

    @NotBlank(message = "Delivery address is required")
    @Size(max = 250, message = "Delivery address is too long")
    private String deliveryAddress;
}
