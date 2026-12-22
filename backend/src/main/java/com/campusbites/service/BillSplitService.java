package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.*;
import com.campusbites.repository.CartItemRepository;
import com.campusbites.repository.GroupMemberRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

/**
 * Exact rounding-safe proportional bill splitting engine.
 *
 * Uses integer paise (1 INR = 100 paise) and the Largest Remainder Method
 * (Hamilton apportionment) so that:
 *   SUM(student.sharedCharges) == totalSharedCharges
 *   SUM(student.discountShare) == groupDiscount
 *   SUM(student.finalPayable)  == foodSubtotal + totalSharedCharges - groupDiscount
 * ALWAYS holds to the exact paisa (₹0.01) for any group size and item prices.
 */
@Service
public class BillSplitService {
    private final CartItemRepository cartItemRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final DiscountService discountService;

    public BillSplitService(
            CartItemRepository cartItemRepository,
            GroupMemberRepository groupMemberRepository,
            DiscountService discountService
    ) {
        this.cartItemRepository = cartItemRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.discountService = discountService;
    }

    public BillSplitResponse calculateBill(GroupOrder group) {
        List<CartItem> cartItems = cartItemRepository.findByGroupOrderIdOrderByCreatedAtAsc(group.getId());
        List<GroupMember> members = groupMemberRepository.findByGroupOrderIdOrderByJoinedAtAsc(group.getId());
        Map<Long, GroupMember> memberMap = new HashMap<>();
        for (GroupMember m : members) {
            memberMap.put(m.getStudent().getId(), m);
        }

        Restaurant r = group.getRestaurant();
        BigDecimal deliveryFee = cartItems.isEmpty() ? BigDecimal.ZERO : r.getDeliveryFee();
        BigDecimal platformFee = cartItems.isEmpty() ? BigDecimal.ZERO : r.getPlatformFee();
        BigDecimal taxes = cartItems.isEmpty() ? BigDecimal.ZERO : r.getTaxFlat();
        BigDecimal totalSharedCharges = deliveryFee.add(platformFee).add(taxes);

        // Group cart items by student preserving insertion order
        Map<Long, List<CartItem>> itemsByStudent = new LinkedHashMap<>();
        for (CartItem item : cartItems) {
            itemsByStudent.computeIfAbsent(item.getStudent().getId(), k -> new ArrayList<>()).add(item);
        }

        BigDecimal foodSubtotal = cartItems.stream()
                .map(CartItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        DiscountProgressDto discountProgress = discountService.evaluate(
                foodSubtotal, members.size(), group.getAppliedCouponCode()
        );
        BigDecimal groupDiscount = discountProgress.appliedDiscount();
        BigDecimal finalGroupBill = foodSubtotal.add(totalSharedCharges).subtract(groupDiscount)
                .max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);

        // Build proportional allocation arrays in exact integer paise
        List<Long> studentIds = new ArrayList<>(itemsByStudent.keySet());
        long[] subtotalsPaise = new long[studentIds.size()];
        for (int i = 0; i < studentIds.size(); i++) {
            BigDecimal st = itemsByStudent.get(studentIds.get(i)).stream()
                    .map(CartItem::getLineTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            subtotalsPaise[i] = toPaise(st);
        }

        long[] chargeSharesPaise = allocateLargestRemainder(toPaise(totalSharedCharges), subtotalsPaise);
        long[] discountSharesPaise = allocateLargestRemainder(toPaise(groupDiscount), subtotalsPaise);

        List<StudentSplitDto> splits = new ArrayList<>();
        BigDecimal sumPayables = BigDecimal.ZERO;

        for (int i = 0; i < studentIds.size(); i++) {
            Long sid = studentIds.get(i);
            List<CartItem> sItems = itemsByStudent.get(sid);
            Student student = sItems.get(0).getStudent();
            GroupMember gm = memberMap.get(sid);

            BigDecimal sSubtotal = fromPaise(subtotalsPaise[i]);
            BigDecimal sCharges = fromPaise(chargeSharesPaise[i]);
            BigDecimal sDiscount = fromPaise(discountSharesPaise[i]);
            BigDecimal sFinal = sSubtotal.add(sCharges).subtract(sDiscount).setScale(2, RoundingMode.HALF_UP);
            sumPayables = sumPayables.add(sFinal);

            BigDecimal sharePct = foodSubtotal.compareTo(BigDecimal.ZERO) > 0
                    ? sSubtotal.multiply(BigDecimal.valueOf(100)).divide(foodSubtotal, 1, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;

            splits.add(new StudentSplitDto(
                    student.getId(),
                    student.getName(),
                    student.getAvatarColor(),
                    gm != null && gm.isPaymentConfirmed(),
                    gm != null ? gm.getPaymentMethod() : null,
                    sItems.stream().map(CartItemDto::from).toList(),
                    sSubtotal,
                    sCharges,
                    sDiscount,
                    sFinal,
                    sharePct
            ));
        }

        sumPayables = sumPayables.setScale(2, RoundingMode.HALF_UP);
        boolean exactMatch = cartItems.isEmpty() || sumPayables.compareTo(finalGroupBill) == 0;

        return new BillSplitResponse(
                group.getId(),
                group.getGroupName(),
                r.getName(),
                foodSubtotal,
                deliveryFee.setScale(2, RoundingMode.HALF_UP),
                platformFee.setScale(2, RoundingMode.HALF_UP),
                taxes.setScale(2, RoundingMode.HALF_UP),
                totalSharedCharges.setScale(2, RoundingMode.HALF_UP),
                groupDiscount.setScale(2, RoundingMode.HALF_UP),
                finalGroupBill,
                sumPayables,
                exactMatch,
                "Proportional to food subtotal (Hamilton Largest Remainder Method, exact to ₹0.01)",
                discountProgress,
                splits
        );
    }

    /**
     * Pure deterministic Largest Remainder apportionment in exact integer paise.
     * Package-visible so unit tests can verify rounding invariants directly.
     */
    public static long[] allocateLargestRemainder(long totalToAllocatePaise, long[] weightsPaise) {
        int n = weightsPaise.length;
        long[] result = new long[n];
        if (n == 0 || totalToAllocatePaise == 0) {
            return result;
        }
        long weightSum = 0;
        for (long w : weightsPaise) {
            weightSum += w;
        }
        if (weightSum == 0) {
            return result;
        }

        long distributed = 0;
        double[] remainders = new double[n];
        for (int i = 0; i < n; i++) {
            double exact = (double) totalToAllocatePaise * weightsPaise[i] / weightSum;
            long floored = (long) Math.floor(exact);
            result[i] = floored;
            distributed += floored;
            remainders[i] = exact - floored;
        }

        long remainderPaise = totalToAllocatePaise - distributed;
        Integer[] indices = new Integer[n];
        for (int i = 0; i < n; i++) indices[i] = i;

        // Assign leftover paise to largest fractional remainders (tie-break by larger weight, then index)
        Arrays.sort(indices, (a, b) -> {
            int cmp = Double.compare(remainders[b], remainders[a]);
            if (cmp != 0) return cmp;
            int wCmp = Long.compare(weightsPaise[b], weightsPaise[a]);
            if (wCmp != 0) return wCmp;
            return Integer.compare(a, b);
        });

        for (int k = 0; k < remainderPaise; k++) {
            result[indices[k % n]] += 1;
        }
        return result;
    }

    public static long toPaise(BigDecimal amount) {
        return amount.setScale(2, RoundingMode.HALF_UP).movePointRight(2).longValueExact();
    }

    public static BigDecimal fromPaise(long paise) {
        return BigDecimal.valueOf(paise, 2).setScale(2, RoundingMode.HALF_UP);
    }
}
