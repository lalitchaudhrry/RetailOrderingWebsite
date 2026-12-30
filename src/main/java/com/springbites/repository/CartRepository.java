package com.springbites.repository;

import com.springbites.entity.Cart;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    Optional<Cart> findByUserEmail(String email);

    // SELECT ... FOR UPDATE: a second "place order" click waits here, then finds an empty cart
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select c from Cart c where c.user.email = :email")
    Optional<Cart> findByUserEmailForUpdate(String email);
}
