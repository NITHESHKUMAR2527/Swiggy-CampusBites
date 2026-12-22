package com.campusbites.repository;

import com.campusbites.entity.Reward;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RewardRepository extends JpaRepository<Reward, Long> {
    List<Reward> findByStudentIdOrderByAwardedAtDesc(Long studentId);
    boolean existsByStudentIdAndCode(Long studentId, String code);
}
