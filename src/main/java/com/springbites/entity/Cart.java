package com.springbites.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // One cart per user, enforced by the database
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<CartItem> items = new ArrayList<>();

    /**
     * CartItem owns the relationship (mappedBy = "cart"), so the cart_id column is only
     * filled in when item.cart is set. Always add items through this method.
     */
    public void addItem(CartItem item) {
        item.setCart(this);
        items.add(item);
    }
}
