package com.springbites.repository;

import com.springbites.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActiveTrueOrderById();

    Optional<Product> findByIdAndActiveTrue(Long id);

    /**
     * Checks and reduces stock in one SQL statement, so two customers can never both buy
     * the last item. Returns 1 when it worked and 0 when there was not enough stock.
     */
    @Modifying
    @Query("""
            update Product p set p.stock = p.stock - :quantity
            where p.id = :id and p.active = true and p.stock >= :quantity
            """)
    int reduceStock(Long id, int quantity);
}
