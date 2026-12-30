package com.springbites.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Getter
@Setter
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String description;

    // Which picture / 3D model the frontend shows, for example "margherita"
    private String imageKey;

    private Boolean vegetarian = true;

    // BigDecimal, not Double: money must not pick up rounding errors
    @Column(precision = 10, scale = 2)
    private BigDecimal price;

    private Integer stock;

    // Deleting a product only sets this to false, because old orders still point to it
    private Boolean active = true;

    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    @ManyToOne
    @JoinColumn(name = "brand_id")
    private Brand brand;
}
