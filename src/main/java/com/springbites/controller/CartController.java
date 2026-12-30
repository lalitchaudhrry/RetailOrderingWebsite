package com.springbites.controller;

import com.springbites.dto.AddToCartRequest;
import com.springbites.dto.CartResponse;
import com.springbites.dto.UpdateCartItemRequest;
import com.springbites.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** @AuthenticationPrincipal is the email that JwtFilter took from the verified token. */
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public CartResponse getCart(@AuthenticationPrincipal String email) {
        return cartService.getCart(email);
    }

    @PostMapping("/add")
    public CartResponse addToCart(
            @AuthenticationPrincipal String email, @Valid @RequestBody AddToCartRequest request) {
        return cartService.addToCart(email, request);
    }

    @PutMapping("/items/{productId}")
    public CartResponse updateItem(
            @AuthenticationPrincipal String email,
            @PathVariable Long productId,
            @Valid @RequestBody UpdateCartItemRequest request) {
        return cartService.updateItem(email, productId, request.getQuantity());
    }

    @DeleteMapping("/items/{productId}")
    public CartResponse removeItem(@AuthenticationPrincipal String email, @PathVariable Long productId) {
        return cartService.removeItem(email, productId);
    }

    @DeleteMapping("/clear")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearCart(@AuthenticationPrincipal String email) {
        cartService.clearCart(email);
    }
}
