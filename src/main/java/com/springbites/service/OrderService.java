package com.springbites.service;

import com.springbites.dto.OrderItemResponse;
import com.springbites.dto.OrderResponse;
import com.springbites.dto.PlaceOrderRequest;
import com.springbites.entity.Cart;
import com.springbites.entity.CartItem;
import com.springbites.entity.Order;
import com.springbites.entity.OrderItem;
import com.springbites.entity.OrderStatus;
import com.springbites.entity.Product;
import com.springbites.exception.CartEmptyException;
import com.springbites.exception.InsufficientStockException;
import com.springbites.exception.ResourceNotFoundException;
import com.springbites.repository.CartRepository;
import com.springbites.repository.OrderRepository;
import com.springbites.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class OrderService {

    private static final int ADMIN_PAGE_SIZE = 50;

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    /**
     * All or nothing: if any item is out of stock, the exception rolls back the whole
     * transaction, so no stock is lost and the cart stays as it was.
     */
    public OrderResponse placeOrder(String email, PlaceOrderRequest request) {

        // Must be the first query of the transaction, so that everything read later is fresh
        Cart cart = cartRepository.findByUserEmailForUpdate(email)
                .filter(c -> !c.getItems().isEmpty())
                .orElseThrow(() -> new CartEmptyException("Your cart is empty"));

        Order order = new Order();
        order.setUser(cart.getUser());
        order.setStatus(OrderStatus.CONFIRMED);
        order.setDeliveryAddress(request.getDeliveryAddress().trim());

        BigDecimal total = BigDecimal.ZERO;

        // Always the same product order, so two checkouts can't deadlock on each other's rows
        List<CartItem> items = cart.getItems().stream()
                .sorted(Comparator.comparing(i -> i.getProduct().getId()))
                .toList();

        for (CartItem item : items) {
            Product product = item.getProduct();

            if (productRepository.reduceStock(product.getId(), item.getQuantity()) == 0) {
                throw new InsufficientStockException(
                        product.getName() + " just sold out in that quantity. Update your cart and try again");
            }

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setQuantity(item.getQuantity());
            orderItem.setPrice(product.getPrice());
            order.getItems().add(orderItem);

            total = total.add(product.getPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
        }

        order.setTotalAmount(total);
        Order saved = orderRepository.save(order);
        cart.getItems().clear();

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrderHistory(String email) {
        return orderRepository.findByUserEmailOrderByIdDesc(email).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<OrderResponse> getLatestOrders() {
        return orderRepository.findAllByOrderByIdDesc(PageRequest.of(0, ADMIN_PAGE_SIZE)).stream()
                .map(this::mapToResponse)
                .toList();
    }

    public OrderResponse updateStatus(Long orderId, OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        order.setStatus(status);
        return mapToResponse(order);
    }

    private OrderResponse mapToResponse(Order order) {
        return new OrderResponse(
                order.getId(),
                order.getStatus(),
                order.getTotalAmount(),
                order.getDeliveryAddress(),
                order.getCreatedAt(),
                order.getItems().stream()
                        .map(i -> new OrderItemResponse(
                                i.getProduct().getId(),
                                i.getProduct().getName(),
                                i.getProduct().getImageKey(),
                                i.getPrice(),
                                i.getQuantity()
                        ))
                        .toList()
        );
    }
}
