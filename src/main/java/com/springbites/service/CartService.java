package com.springbites.service;

import com.springbites.dto.AddToCartRequest;
import com.springbites.dto.CartItemResponse;
import com.springbites.dto.CartResponse;
import com.springbites.entity.Cart;
import com.springbites.entity.CartItem;
import com.springbites.entity.Product;
import com.springbites.entity.User;
import com.springbites.exception.InsufficientStockException;
import com.springbites.exception.ResourceNotFoundException;
import com.springbites.repository.CartRepository;
import com.springbites.repository.ProductRepository;
import com.springbites.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/** Every method takes the email from the JWT, so a user can only ever reach their own cart. */
@Service
@RequiredArgsConstructor
@Transactional
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public CartResponse getCart(String email) {
        return cartRepository.findByUserEmail(email)
                .map(this::mapToResponse)
                .orElseGet(() -> new CartResponse(List.of(), BigDecimal.ZERO));
    }

    public CartResponse addToCart(String email, AddToCartRequest request) {
        Cart cart = cartRepository.findByUserEmail(email).orElseGet(() -> createCart(email));

        Product product = productRepository.findByIdAndActiveTrue(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        // Adding the same product again raises its quantity instead of making a second line
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElseGet(() -> {
                    CartItem created = new CartItem();
                    created.setProduct(product);
                    created.setQuantity(0);
                    cart.addItem(created);
                    return created;
                });

        setQuantity(item, item.getQuantity() + request.getQuantity());
        return mapToResponse(cartRepository.save(cart));
    }

    public CartResponse updateItem(String email, Long productId, int quantity) {
        Cart cart = requireCart(email);
        CartItem item = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(productId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("That item is not in your cart"));

        setQuantity(item, quantity);
        return mapToResponse(cart);
    }

    public CartResponse removeItem(String email, Long productId) {
        Cart cart = requireCart(email);
        cart.getItems().removeIf(i -> i.getProduct().getId().equals(productId));
        return mapToResponse(cart);
    }

    public void clearCart(String email) {
        cartRepository.findByUserEmail(email).ifPresent(cart -> cart.getItems().clear());
    }

    private Cart createCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Cart cart = new Cart();
        cart.setUser(user);
        return cart;
    }

    private Cart requireCart(String email) {
        return cartRepository.findByUserEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Your cart is empty"));
    }

    private void setQuantity(CartItem item, int quantity) {
        Product product = item.getProduct();
        if (quantity > product.getStock()) {
            throw new InsufficientStockException(
                    "Only " + product.getStock() + " of " + product.getName() + " left");
        }
        item.setQuantity(quantity);
    }

    private CartResponse mapToResponse(Cart cart) {
        BigDecimal total = cart.getItems().stream()
                .map(i -> i.getProduct().getPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<CartItemResponse> items = cart.getItems().stream()
                .map(i -> new CartItemResponse(
                        i.getProduct().getId(),
                        i.getProduct().getName(),
                        i.getProduct().getImageKey(),
                        i.getProduct().getPrice(),
                        i.getQuantity(),
                        i.getProduct().getStock(),
                        i.getProduct().getActive() && i.getProduct().getStock() >= i.getQuantity()
                ))
                .toList();

        return new CartResponse(items, total);
    }
}
