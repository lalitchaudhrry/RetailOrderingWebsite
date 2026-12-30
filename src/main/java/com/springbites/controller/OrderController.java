package com.springbites.controller;

import com.springbites.dto.OrderResponse;
import com.springbites.dto.PlaceOrderRequest;
import com.springbites.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderResponse placeOrder(
            @AuthenticationPrincipal String email, @Valid @RequestBody PlaceOrderRequest request) {
        return orderService.placeOrder(email, request);
    }

    @GetMapping
    public List<OrderResponse> orderHistory(@AuthenticationPrincipal String email) {
        return orderService.getOrderHistory(email);
    }
}
