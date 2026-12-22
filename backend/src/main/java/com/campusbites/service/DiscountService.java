package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.Coupon;
import com.campusbites.repository.CouponRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class DiscountService {
    private final CouponRepository couponRepository;

    public DiscountService(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    public DiscountProgressDto evaluate(BigDecimal subtotal, int memberCount, String appliedCouponCode) {
        List<Coupon> active = couponRepository.findByActiveTrueOrderByMinOrderValueAsc();
        List<Coupon> autoTiers = active.stream()
                .filter(Coupon::isAutoTier)
                .sorted(Comparator.comparing(Coupon::getMinOrderValue))
                .toList();

        // 1. Check explicitly applied coupon (e.g., LUNCH50 for 5-member demo squad)
        Coupon matched = null;
        if (appliedCouponCode != null && !appliedCouponCode.isBlank()) {
            Optional<Coupon> opt = active.stream()
                    .filter(c -> c.getCode().equalsIgnoreCase(appliedCouponCode.trim()))
                    .findFirst();
            if (opt.isPresent()) {
                Coupon c = opt.get();
                if (subtotal.compareTo(c.getMinOrderValue()) >= 0 && memberCount >= c.getMinMembers()) {
                    matched = c;
                }
            }
        }

        // 2. Also check best qualifying auto-tier
        Coupon bestTier = null;
        for (Coupon tier : autoTiers) {
            if (subtotal.compareTo(tier.getMinOrderValue()) >= 0 && memberCount >= tier.getMinMembers()) {
                bestTier = tier;
            }
        }

        // Pick whichever gives the larger discount
        if (bestTier != null && (matched == null || bestTier.getDiscountAmount().compareTo(matched.getDiscountAmount()) > 0)) {
            matched = bestTier;
        }

        // 3. Find next auto tier above current subtotal for the progress bar
        Coupon nextTier = null;
        for (Coupon tier : autoTiers) {
            if (subtotal.compareTo(tier.getMinOrderValue()) < 0) {
                nextTier = tier;
                break;
            }
        }

        BigDecimal appliedDiscount = matched != null ? matched.getDiscountAmount() : BigDecimal.ZERO;
        // Never exceed subtotal
        if (appliedDiscount.compareTo(subtotal) > 0) {
            appliedDiscount = subtotal;
        }

        BigDecimal nextTarget = nextTier != null ? nextTier.getMinOrderValue() : BigDecimal.ZERO;
        BigDecimal nextDiscount = nextTier != null ? nextTier.getDiscountAmount() : BigDecimal.ZERO;
        BigDecimal amountToNext = nextTier != null
                ? nextTier.getMinOrderValue().subtract(subtotal).max(BigDecimal.ZERO)
                : BigDecimal.ZERO;

        double progressPct;
        String message;
        if (nextTier == null) {
            progressPct = 100.0;
            message = "Max group discount tier unlocked! You're saving ₹" + appliedDiscount.stripTrailingZeros().toPlainString() + " (demo offer).";
        } else {
            progressPct = nextTarget.compareTo(BigDecimal.ZERO) > 0
                    ? subtotal.divide(nextTarget, 4, RoundingMode.HALF_UP)
                            .multiply(BigDecimal.valueOf(100))
                            .min(BigDecimal.valueOf(100))
                            .doubleValue()
                    : 0.0;
            if (matched != null) {
                message = "Saving ₹" + appliedDiscount.stripTrailingZeros().toPlainString()
                        + " now! Add ₹" + amountToNext.setScale(0, RoundingMode.CEILING)
                        + " more to unlock ₹" + nextDiscount.stripTrailingZeros().toPlainString() + " off.";
            } else {
                message = "Add ₹" + amountToNext.setScale(0, RoundingMode.CEILING)
                        + " more to unlock ₹" + nextDiscount.stripTrailingZeros().toPlainString() + " group discount!";
            }
        }

        return new DiscountProgressDto(
                appliedDiscount.setScale(2, RoundingMode.HALF_UP),
                matched != null ? matched.getCode() : null,
                matched != null ? matched.getTitle() : null,
                matched != null ? matched.getDescription() : null,
                nextTarget,
                nextDiscount,
                amountToNext.setScale(2, RoundingMode.HALF_UP),
                progressPct,
                message,
                active.stream().map(CouponDto::from).toList(),
                true
        );
    }
}
