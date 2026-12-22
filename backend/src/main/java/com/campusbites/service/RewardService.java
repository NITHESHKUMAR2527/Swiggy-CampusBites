package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.*;
import com.campusbites.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class RewardService {
    private final RewardRepository rewardRepository;
    private final StudentRepository studentRepository;
    private final PaymentRepository paymentRepository;
    private final CouponRepository couponRepository;

    public RewardService(
            RewardRepository rewardRepository,
            StudentRepository studentRepository,
            PaymentRepository paymentRepository,
            CouponRepository couponRepository
    ) {
        this.rewardRepository = rewardRepository;
        this.studentRepository = studentRepository;
        this.paymentRepository = paymentRepository;
        this.couponRepository = couponRepository;
    }

    @Transactional
    public void awardForCompletedGroupOrder(Student student, BigDecimal discountShare, int groupSize) {
        int orderCount = paymentRepository.findByStudentId(student.getId()).size();
        int bonus = 20;
        student.setRewardPoints(student.getRewardPoints() + bonus);
        student.setTotalMoneySaved(student.getTotalMoneySaved().add(discountShare));

        rewardRepository.save(new Reward(
                student,
                "GROUP_ORDER_BONUS_" + System.currentTimeMillis(),
                "Group Order Completed",
                "Simulated reward for completing a CampusBites group order.",
                bonus,
                Enums.RewardType.ORDER_BONUS
        ));

        if (!rewardRepository.existsByStudentIdAndCode(student.getId(), "FIRST_GROUP_ORDER")) {
            student.setRewardPoints(student.getRewardPoints() + 50);
            rewardRepository.save(new Reward(
                    student, "FIRST_GROUP_ORDER", "First Group Order",
                    "Achievement unlocked: Placed your first group order!",
                    50, Enums.RewardType.ACHIEVEMENT
            ));
        }

        if (groupSize >= 4 && !rewardRepository.existsByStudentIdAndCode(student.getId(), "INVITE_3_FRIENDS")) {
            student.setRewardPoints(student.getRewardPoints() + 30);
            rewardRepository.save(new Reward(
                    student, "INVITE_3_FRIENDS", "Invite 3 Friends",
                    "Achievement unlocked: Ordered in a squad with 3+ friends!",
                    30, Enums.RewardType.REFERRAL
            ));
        }

        if (orderCount >= 5 && !rewardRepository.existsByStudentIdAndCode(student.getId(), "FIVE_GROUP_ORDERS")) {
            student.setRewardPoints(student.getRewardPoints() + 100);
            rewardRepository.save(new Reward(
                    student, "FIVE_GROUP_ORDERS", "Complete 5 Group Orders",
                    "Achievement unlocked: CampusBites Group Legend!",
                    100, Enums.RewardType.ACHIEVEMENT
            ));
        }

        studentRepository.save(student);
    }

    public RewardsSummaryResponse getSummary(Student student) {
        List<Reward> history = rewardRepository.findByStudentIdOrderByAwardedAtDesc(student.getId());
        int completedOrders = paymentRepository.findByStudentId(student.getId()).size();
        boolean hasFirst = rewardRepository.existsByStudentIdAndCode(student.getId(), "FIRST_GROUP_ORDER");
        boolean hasInvite = rewardRepository.existsByStudentIdAndCode(student.getId(), "INVITE_3_FRIENDS");
        boolean hasFive = rewardRepository.existsByStudentIdAndCode(student.getId(), "FIVE_GROUP_ORDERS");

        List<AchievementBadgeDto> badges = List.of(
                new AchievementBadgeDto("FIRST_GROUP_ORDER", "First Group Order", "Complete your first group food order with friends.", 50, hasFirst),
                new AchievementBadgeDto("INVITE_3_FRIENDS", "Invite 3 Friends", "Order together in a squad of 4+ students.", 30, hasInvite),
                new AchievementBadgeDto("FIVE_GROUP_ORDERS", "Complete 5 Group Orders", "Save big across 5 CampusBites group orders.", 100, hasFive)
        );

        List<CouponDto> offers = couponRepository.findByActiveTrueOrderByMinOrderValueAsc().stream()
                .map(CouponDto::from).toList();

        return new RewardsSummaryResponse(
                student.getId(),
                student.getName(),
                student.getRewardPoints(),
                student.getTotalMoneySaved(),
                student.getReferralCode(),
                completedOrders,
                badges,
                offers,
                history.stream().map(RewardDto::from).toList(),
                true
        );
    }
}
