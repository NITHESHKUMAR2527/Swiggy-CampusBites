package com.campusbites.repository;

import com.campusbites.entity.GroupOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupOrderRepository extends JpaRepository<GroupOrder, Long> {
    Optional<GroupOrder> findByInviteCodeIgnoreCase(String inviteCode);
    List<GroupOrder> findAllByOrderByCreatedAtDesc();
}
