package com.campusbites.dto;

import com.campusbites.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public class Dtos {

    // -------- Auth --------
    public record RegisterRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 4, max = 100) String password,
            @NotNull Long collegeId,
            @NotBlank @Size(max = 100) String department,
            @NotBlank @Size(max = 40) String yearOfStudy
    ) {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record DemoLoginRequest(
            @NotBlank @Email String email
    ) {}

    public record AuthResponse(
            String token,
            StudentDto student,
            boolean isDemoAuth,
            String authNotice
    ) {}

    public record StudentDto(
            Long id,
            String name,
            String email,
            Long collegeId,
            String collegeName,
            List<String> deliveryLocations,
            String department,
            String yearOfStudy,
            String role,
            Integer rewardPoints,
            BigDecimal totalMoneySaved,
            String referralCode,
            boolean isDemoAccount,
            String avatarColor
    ) {
        public static StudentDto from(Student s) {
            return new StudentDto(
                    s.getId(),
                    s.getName(),
                    s.getEmail(),
                    s.getCollege().getId(),
                    s.getCollege().getName(),
                    s.getCollege().getDeliveryLocationList(),
                    s.getDepartment(),
                    s.getYearOfStudy(),
                    s.getRole().name(),
                    s.getRewardPoints(),
                    s.getTotalMoneySaved(),
                    s.getReferralCode(),
                    s.isDemoAccount(),
                    s.getAvatarColor()
            );
        }
    }

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String name,
            @NotNull Long collegeId,
            @NotBlank @Size(max = 100) String department,
            @NotBlank @Size(max = 40) String yearOfStudy
    ) {}

    public record CollegeDto(
            Long id,
            String name,
            String city,
            String state,
            List<String> deliveryLocations
    ) {
        public static CollegeDto from(College c) {
            return new CollegeDto(c.getId(), c.getName(), c.getCity(), c.getState(), c.getDeliveryLocationList());
        }
    }

    // -------- Restaurants & Menu --------
    public record RestaurantDto(
            Long id,
            String name,
            String description,
            List<String> cuisines,
            String imageUrl,
            BigDecimal rating,
            Integer reviewCount,
            Integer deliveryTimeMins,
            String priceRange,
            BigDecimal avgCostForOne,
            boolean pureVeg,
            boolean open,
            String demoSourceLabel,
            BigDecimal deliveryFee,
            BigDecimal platformFee,
            BigDecimal taxFlat
    ) {
        public static RestaurantDto from(Restaurant r) {
            return new RestaurantDto(
                    r.getId(), r.getName(), r.getDescription(), r.getCuisineList(),
                    r.getImageUrl(), r.getRating(), r.getReviewCount(), r.getDeliveryTimeMins(),
                    r.getPriceRange(), r.getAvgCostForOne(), r.isPureVeg(), r.isOpen(),
                    r.getDemoSourceLabel(), r.getDeliveryFee(), r.getPlatformFee(), r.getTaxFlat()
            );
        }
    }

    public record MenuItemDto(
            Long id,
            Long restaurantId,
            String restaurantName,
            String name,
            String description,
            String category,
            BigDecimal price,
            boolean isVeg,
            String imageUrl,
            boolean isPopular,
            boolean isAvailable,
            String tags,
            BigDecimal rating,
            Integer deliveryTimeMins
    ) {
        public static MenuItemDto from(MenuItem m) {
            return new MenuItemDto(
                    m.getId(), m.getRestaurant().getId(), m.getRestaurant().getName(),
                    m.getName(), m.getDescription(), m.getCategory(), m.getPrice(),
                    m.isVeg(), m.getImageUrl(), m.isPopular(), m.isAvailable(), m.getTags(),
                    m.getRestaurant().getRating(), m.getRestaurant().getDeliveryTimeMins()
            );
        }
    }

    // -------- Coupons --------
    public record CouponDto(
            Long id,
            String code,
            String title,
            String description,
            BigDecimal minOrderValue,
            BigDecimal discountAmount,
            Integer minMembers,
            boolean autoTier,
            boolean demoOffer,
            boolean active
    ) {
        public static CouponDto from(Coupon c) {
            return new CouponDto(
                    c.getId(), c.getCode(), c.getTitle(), c.getDescription(),
                    c.getMinOrderValue(), c.getDiscountAmount(), c.getMinMembers(),
                    c.isAutoTier(), c.isDemoOffer(), c.isActive()
            );
        }
    }

    public record CreateCouponRequest(
            @NotBlank @Size(max = 40) String code,
            @NotBlank @Size(max = 120) String title,
            @NotBlank @Size(max = 300) String description,
            @NotNull @DecimalMin("0") BigDecimal minOrderValue,
            @NotNull @DecimalMin("1") BigDecimal discountAmount,
            @NotNull @Min(1) Integer minMembers,
            boolean autoTier,
            boolean active
    ) {}

    // -------- Group Orders --------
    public record CreateGroupRequest(
            @NotBlank @Size(max = 150) String groupName,
            Long collegeId,
            @NotNull Long restaurantId,
            @NotBlank @Size(max = 200) String deliveryLocation,
            @Min(2) @Max(50) Integer maxMembers,
            @DecimalMin("100") BigDecimal minOrderValue,
            @Min(5) @Max(180) Integer deadlineMinutes,
            String appliedCouponCode
    ) {}

    public record JoinGroupRequest(
            @NotBlank String inviteCode
    ) {}

    public record GroupMemberDto(
            Long id,
            Long studentId,
            String name,
            String email,
            String department,
            String yearOfStudy,
            String avatarColor,
            boolean isHost,
            boolean paymentConfirmed,
            String paymentMethod,
            Instant joinedAt,
            Instant paidAt
    ) {}

    public record GroupOrderDto(
            Long id,
            String groupName,
            String inviteCode,
            String shareLink,
            StudentDto host,
            CollegeDto college,
            RestaurantDto restaurant,
            String deliveryLocation,
            Integer maxMembers,
            BigDecimal minOrderValue,
            String appliedCouponCode,
            Instant deadlineAt,
            String status,
            List<GroupMemberDto> members,
            int memberCount,
            int itemCount,
            BigDecimal cartSubtotal,
            Instant createdAt
    ) {}

    // -------- Cart --------
    public record AddCartItemRequest(
            @NotNull Long menuItemId,
            @Min(1) @Max(20) Integer quantity,
            String note,
            Long actingStudentId // optional demo helper for switching between demo friends
    ) {}

    public record UpdateCartItemRequest(
            @NotNull @Min(1) @Max(20) Integer quantity,
            String note
    ) {}

    public record CartItemDto(
            Long id,
            Long groupOrderId,
            Long studentId,
            String studentName,
            String studentAvatarColor,
            Long menuItemId,
            String itemName,
            String category,
            String imageUrl,
            boolean isVeg,
            Integer quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal,
            String note
    ) {
        public static CartItemDto from(CartItem c) {
            return new CartItemDto(
                    c.getId(), c.getGroupOrder().getId(), c.getStudent().getId(),
                    c.getStudent().getName(), c.getStudent().getAvatarColor(),
                    c.getMenuItem().getId(), c.getMenuItem().getName(),
                    c.getMenuItem().getCategory(), c.getMenuItem().getImageUrl(),
                    c.getMenuItem().isVeg(), c.getQuantity(), c.getUnitPrice(),
                    c.getLineTotal(), c.getNote()
            );
        }
    }

    public record StudentCartGroupDto(
            Long studentId,
            String studentName,
            String avatarColor,
            boolean paymentConfirmed,
            List<CartItemDto> items,
            BigDecimal studentSubtotal
    ) {}

    public record GroupCartResponse(
            Long groupOrderId,
            BigDecimal subtotal,
            int totalItems,
            List<CartItemDto> items,
            List<StudentCartGroupDto> byStudent
    ) {}

    // -------- Bill Split & Discount --------
    public record DiscountProgressDto(
            BigDecimal appliedDiscount,
            String appliedRuleCode,
            String appliedRuleTitle,
            String appliedRuleDescription,
            BigDecimal nextTierTarget,
            BigDecimal nextTierDiscount,
            BigDecimal amountToNextTier,
            double progressPercent,
            String progressMessage,
            List<CouponDto> availableOffers,
            boolean isDemoOffer
    ) {}

    public record StudentSplitDto(
            Long studentId,
            String studentName,
            String avatarColor,
            boolean paymentConfirmed,
            String paymentMethod,
            List<CartItemDto> items,
            BigDecimal foodSubtotal,
            BigDecimal sharedCharges,
            BigDecimal discountShare,
            BigDecimal finalPayable,
            BigDecimal sharePercent
    ) {}

    public record BillSplitResponse(
            Long groupOrderId,
            String groupName,
            String restaurantName,
            BigDecimal foodSubtotal,
            BigDecimal deliveryFee,
            BigDecimal platformFee,
            BigDecimal taxes,
            BigDecimal totalSharedCharges,
            BigDecimal groupDiscount,
            BigDecimal finalGroupBill,
            BigDecimal sumOfIndividualPayables,
            boolean exactMatchVerified,
            String allocationMethod,
            DiscountProgressDto discountProgress,
            List<StudentSplitDto> splits
    ) {}

    public record ConfirmPaymentRequest(
            Long studentId,
            String paymentMethod
    ) {}

    public record ApplyCouponRequest(
            String couponCode
    ) {}

    // -------- Orders & Tracking --------
    public record OrderItemDto(
            Long id,
            Long studentId,
            String studentName,
            Long menuItemId,
            String itemName,
            Integer quantity,
            BigDecimal unitPrice,
            BigDecimal lineTotal,
            BigDecimal shareOfCharges,
            BigDecimal shareOfDiscount,
            BigDecimal finalPayable
    ) {}

    public record PaymentDto(
            Long id,
            Long studentId,
            String studentName,
            BigDecimal foodSubtotal,
            BigDecimal sharedCharges,
            BigDecimal discountShare,
            BigDecimal finalAmount,
            String status,
            String method,
            String referenceId,
            Instant paidAt
    ) {}

    public record OrderDto(
            Long id,
            String orderNumber,
            Long groupOrderId,
            String groupName,
            String restaurantName,
            String restaurantImageUrl,
            String collegeName,
            String deliveryLocation,
            BigDecimal subtotal,
            BigDecimal deliveryFee,
            BigDecimal platformFee,
            BigDecimal taxes,
            BigDecimal discountAmount,
            String appliedCouponCode,
            BigDecimal finalTotal,
            String trackingStage,
            Instant trackingUpdatedAt,
            boolean isSimulated,
            Instant createdAt,
            List<OrderItemDto> items,
            List<PaymentDto> payments
    ) {}

    public record TrackingStepDto(
            String stage,
            String label,
            String description,
            boolean completed,
            boolean current
    ) {}

    public record OrderTrackingResponse(
            Long orderId,
            String orderNumber,
            String groupName,
            String restaurantName,
            String deliveryLocation,
            String currentStage,
            Instant updatedAt,
            boolean isSimulated,
            String simulationNotice,
            List<TrackingStepDto> steps
    ) {}

    // -------- Rewards --------
    public record RewardDto(
            Long id,
            String code,
            String title,
            String description,
            Integer points,
            String rewardType,
            boolean isSimulated,
            Instant awardedAt
    ) {
        public static RewardDto from(Reward r) {
            return new RewardDto(
                    r.getId(), r.getCode(), r.getTitle(), r.getDescription(),
                    r.getPoints(), r.getRewardType().name(), r.isSimulated(), r.getAwardedAt()
            );
        }
    }

    public record AchievementBadgeDto(
            String code,
            String title,
            String description,
            int points,
            boolean unlocked
    ) {}

    public record RewardsSummaryResponse(
            Long studentId,
            String studentName,
            Integer totalPoints,
            BigDecimal totalMoneySaved,
            String referralCode,
            int completedGroupOrders,
            List<AchievementBadgeDto> achievements,
            List<CouponDto> studentOffers,
            List<RewardDto> history,
            boolean isSimulated
    ) {}

    // -------- AI --------
    public record AiRecommendationRequest(
            @NotNull @DecimalMin("20") @DecimalMax("5000") BigDecimal budget,
            String dietPreference,
            String cuisine,
            String mealStyle
    ) {}

    // -------- Analytics --------
    public record AnalyticsResponse(
            long totalStudents,
            long totalGroupOrders,
            long totalTransactions,
            BigDecimal totalOrderVolume,
            BigDecimal avgGroupOrderValue,
            BigDecimal totalSimulatedSavings,
            List<Map<String, Object>> popularRestaurants,
            List<Map<String, Object>> popularItems,
            List<Map<String, Object>> categoryMix,
            List<Map<String, Object>> ordersTrend,
            List<Map<String, Object>> collegeBreakdown,
            boolean isDemoData,
            String disclaimer
    ) {}
}
