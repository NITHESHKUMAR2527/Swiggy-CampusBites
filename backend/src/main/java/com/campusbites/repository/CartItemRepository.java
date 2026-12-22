package com.campusbites.repository;

import com.campusbites.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByGroupOrderIdOrderByCreatedAtAsc(Long groupOrderId);
    Optional<CartItem> findByGroupOrderIdAndStudentIdAndMenuItemId(Long groupOrderId, Long studentId, Long menuItemId);
    void deleteByGroupOrderId(Long groupOrderId);
}
