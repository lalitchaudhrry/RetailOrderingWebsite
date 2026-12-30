package com.springbites.dto;

import com.springbites.entity.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@Data
@AllArgsConstructor
public class OrderResponse {

    private Long orderId;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private String deliveryAddress;
    private Instant createdAt;
    private List<OrderItemResponse> items;
}
