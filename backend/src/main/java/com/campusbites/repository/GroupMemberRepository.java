package com.campusbites.repository;

import com.campusbites.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {
    List<GroupMember> findByGroupOrderIdOrderByJoinedAtAsc(Long groupOrderId);
    Optional<GroupMember> findByGroupOrderIdAndStudentId(Long groupOrderId, Long studentId);
    long countByGroupOrderId(Long groupOrderId);
}
