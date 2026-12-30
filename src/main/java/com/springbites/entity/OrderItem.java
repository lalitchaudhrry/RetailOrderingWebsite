package com.springbites.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private Product product;

    private Integer quantity;

    // Price at the time of ordering, so later price changes don't rewrite old orders
    @Column(precision = 10, scale = 2)
    private BigDecimal price;
}
