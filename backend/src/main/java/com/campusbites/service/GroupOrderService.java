package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.*;
import com.campusbites.exception.ApiException;
import com.campusbites.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class GroupOrderService {
    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private final SecureRandom random = new SecureRandom();

    private final GroupOrderRepository groupOrderRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final CollegeRepository collegeRepository;
    private final RestaurantRepository restaurantRepository;
    private final CartItemRepository cartItemRepository;
    private final StudentRepository studentRepository;
    private final MenuItemRepository menuItemRepository;

    public GroupOrderService(
            GroupOrderRepository groupOrderRepository,
            GroupMemberRepository groupMemberRepository,
            CollegeRepository collegeRepository,
            RestaurantRepository restaurantRepository,
            CartItemRepository cartItemRepository,
            StudentRepository studentRepository,
            MenuItemRepository menuItemRepository
    ) {
        this.groupOrderRepository = groupOrderRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.collegeRepository = collegeRepository;
        this.restaurantRepository = restaurantRepository;
        this.cartItemRepository = cartItemRepository;
        this.studentRepository = studentRepository;
        this.menuItemRepository = menuItemRepository;
    }

    @Transactional
    public GroupOrderDto createGroup(CreateGroupRequest req, Student host) {
        College college = req.collegeId() != null
                ? collegeRepository.findById(req.collegeId())
                    .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "College not found."))
                : host.getCollege();
        Restaurant restaurant = restaurantRepository.findById(req.restaurantId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Restaurant not found."));

        GroupOrder group = new GroupOrder();
        group.setGroupName(req.groupName().trim());
        group.setInviteCode(generateUniqueCode());
        group.setHostStudent(host);
        group.setCollege(college);
        group.setRestaurant(restaurant);
        group.setDeliveryLocation(req.deliveryLocation().trim());
        group.setMaxMembers(req.maxMembers() != null ? req.maxMembers() : 10);
        group.setMinOrderValue(req.minOrderValue() != null ? req.minOrderValue() : BigDecimal.valueOf(500));
        int deadlineMins = req.deadlineMinutes() != null ? req.deadlineMinutes() : 15;
        group.setDeadlineAt(Instant.now().plus(deadlineMins, ChronoUnit.MINUTES));
        group.setAppliedCouponCode(req.appliedCouponCode() != null && !req.appliedCouponCode().isBlank()
                ? req.appliedCouponCode().trim().toUpperCase() : null);
        group.setStatus(Enums.GroupStatus.WAITING_FOR_MEMBERS);

        GroupOrder saved = groupOrderRepository.save(group);
        groupMemberRepository.save(new GroupMember(saved, host));
        return toDto(saved);
    }

    @Transactional
    public GroupOrderDto joinByCode(String inviteCode, Student student) {
        GroupOrder group = groupOrderRepository.findByInviteCodeIgnoreCase(inviteCode.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "No group found with invite code: " + inviteCode));

        if (group.getStatus() == Enums.GroupStatus.ORDER_PLACED || group.getStatus() == Enums.GroupStatus.DELIVERED
                || group.getStatus() == Enums.GroupStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This group order is already closed.");
        }

        if (groupMemberRepository.findByGroupOrderIdAndStudentId(group.getId(), student.getId()).isEmpty()) {
            long count = groupMemberRepository.countByGroupOrderId(group.getId());
            if (count >= group.getMaxMembers()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "This group has reached its maximum member limit (" + group.getMaxMembers() + ").");
            }
            groupMemberRepository.save(new GroupMember(group, student));
            if (group.getStatus() == Enums.GroupStatus.WAITING_FOR_MEMBERS) {
                group.setStatus(Enums.GroupStatus.ORDERING_IN_PROGRESS);
                groupOrderRepository.save(group);
            }
        }
        return toDto(group);
    }

    @Transactional
    public GroupOrderDto applyCoupon(Long groupId, String couponCode) {
        GroupOrder group = getEntity(groupId);
        group.setAppliedCouponCode(couponCode == null || couponCode.isBlank() ? null : couponCode.trim().toUpperCase());
        return toDto(groupOrderRepository.save(group));
    }

    /**
     * Reproducible hackathon demo helper: adds the 4 demo friends (Aarav, Karthik, Priya, Rohan)
     * and optionally populates their exact Campus Food Hub dishes so evaluators can demonstrate
     * the full ₹580 -> ₹50 charges -> ₹50 discount -> ₹580 split workflow in one click.
     */
    @Transactional
    public GroupOrderDto simulateDemoFriends(Long groupId, boolean populateItems) {
        GroupOrder group = getEntity(groupId);
        List<String> friendEmails = List.of(
                "aarav@campusbites.demo",
                "karthik@campusbites.demo",
                "priya@campusbites.demo",
                "rohan@campusbites.demo"
        );
        List<String> dishNames = List.of("Veg Pizza", "Chicken Fried Rice", "Paneer Roll", "French Fries");

        List<MenuItem> restaurantMenu = menuItemRepository.findByRestaurantIdAndAvailableTrue(group.getRestaurant().getId());

        for (int i = 0; i < friendEmails.size(); i++) {
            OptionalStudent opt = new OptionalStudent(studentRepository.findByEmailIgnoreCase(friendEmails.get(i)));
            if (opt.student == null) continue;
            Student friend = opt.student;
            if (groupMemberRepository.findByGroupOrderIdAndStudentId(group.getId(), friend.getId()).isEmpty()) {
                groupMemberRepository.save(new GroupMember(group, friend));
            }
            if (populateItems && !restaurantMenu.isEmpty()) {
                String targetDish = dishNames.get(i);
                MenuItem item = restaurantMenu.stream()
                        .filter(m -> m.getName().equalsIgnoreCase(targetDish))
                        .findFirst()
                        .orElse(restaurantMenu.get(i % restaurantMenu.size()));
                if (cartItemRepository.findByGroupOrderIdAndStudentIdAndMenuItemId(group.getId(), friend.getId(), item.getId()).isEmpty()) {
                    CartItem ci = new CartItem();
                    ci.setGroupOrder(group);
                    ci.setStudent(friend);
                    ci.setMenuItem(item);
                    ci.setQuantity(1);
                    ci.setUnitPrice(item.getPrice());
                    ci.setNote("Demo friend selection");
                    cartItemRepository.save(ci);
                }
            }
        }

        // Also ensure Nithi has Chicken Burger if populateItems is true and host has empty cart
        if (populateItems && !restaurantMenu.isEmpty()) {
            Student host = group.getHostStudent();
            boolean hostHasItem = cartItemRepository.findByGroupOrderIdOrderByCreatedAtAsc(group.getId()).stream()
                    .anyMatch(c -> c.getStudent().getId().equals(host.getId()));
            if (!hostHasItem) {
                MenuItem burger = restaurantMenu.stream()
                        .filter(m -> m.getName().equalsIgnoreCase("Chicken Burger"))
                        .findFirst()
                        .orElse(restaurantMenu.get(0));
                CartItem ci = new CartItem();
                ci.setGroupOrder(group);
                ci.setStudent(host);
                ci.setMenuItem(burger);
                ci.setQuantity(1);
                ci.setUnitPrice(burger.getPrice());
                ci.setNote("Host selection");
                cartItemRepository.save(ci);
            }
            // Pre-apply hackathon demo coupon LUNCH50 on Campus Food Hub 5-member squad
            if (group.getRestaurant().getName().equalsIgnoreCase("Campus Food Hub")) {
                group.setAppliedCouponCode("LUNCH50");
            }
        }

        if (group.getStatus() == Enums.GroupStatus.WAITING_FOR_MEMBERS) {
            group.setStatus(Enums.GroupStatus.ORDERING_IN_PROGRESS);
        }
        return toDto(groupOrderRepository.save(group));
    }

    @Transactional
    public GroupOrderDto confirmPayment(Long groupId, Long targetStudentId, String method, Student caller) {
        GroupOrder group = getEntity(groupId);
        Long sid = targetStudentId != null ? targetStudentId : caller.getId();
        GroupMember gm = groupMemberRepository.findByGroupOrderIdAndStudentId(groupId, sid)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Student is not a member of this group."));
        gm.setPaymentConfirmed(true);
        gm.setPaymentMethod(method == null || method.isBlank() ? "UPI_DEMO" : method);
        gm.setPaidAt(Instant.now());
        groupMemberRepository.save(gm);

        List<GroupMember> members = groupMemberRepository.findByGroupOrderIdOrderByJoinedAtAsc(groupId);
        boolean allPaid = !members.isEmpty() && members.stream().allMatch(GroupMember::isPaymentConfirmed);
        if (!allPaid && group.getStatus() == Enums.GroupStatus.ORDERING_IN_PROGRESS) {
            group.setStatus(Enums.GroupStatus.PAYMENT_PENDING);
            groupOrderRepository.save(group);
        }
        return toDto(group);
    }

    @Transactional
    public GroupOrderDto confirmAllDemoPayments(Long groupId) {
        GroupOrder group = getEntity(groupId);
        List<GroupMember> members = groupMemberRepository.findByGroupOrderIdOrderByJoinedAtAsc(groupId);
        for (GroupMember gm : members) {
            gm.setPaymentConfirmed(true);
            if (gm.getPaymentMethod() == null) gm.setPaymentMethod("UPI_DEMO");
            if (gm.getPaidAt() == null) gm.setPaidAt(Instant.now());
            groupMemberRepository.save(gm);
        }
        if (group.getStatus() == Enums.GroupStatus.WAITING_FOR_MEMBERS || group.getStatus() == Enums.GroupStatus.ORDERING_IN_PROGRESS) {
            group.setStatus(Enums.GroupStatus.PAYMENT_PENDING);
            groupOrderRepository.save(group);
        }
        return toDto(group);
    }

    public GroupOrder getEntity(Long id) {
        return groupOrderRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Group order not found."));
    }

    public GroupOrderDto getById(Long id) {
        return toDto(getEntity(id));
    }

    public List<GroupOrderDto> listAll() {
        return groupOrderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    public GroupOrderDto toDto(GroupOrder g) {
        List<GroupMember> members = groupMemberRepository.findByGroupOrderIdOrderByJoinedAtAsc(g.getId());
        List<CartItem> items = cartItemRepository.findByGroupOrderIdOrderByCreatedAtAsc(g.getId());
        BigDecimal subtotal = items.stream().map(CartItem::getLineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        int itemCount = items.stream().mapToInt(CartItem::getQuantity).sum();

        List<GroupMemberDto> memberDtos = members.stream().map(m -> new GroupMemberDto(
                m.getId(),
                m.getStudent().getId(),
                m.getStudent().getName(),
                m.getStudent().getEmail(),
                m.getStudent().getDepartment(),
                m.getStudent().getYearOfStudy(),
                m.getStudent().getAvatarColor(),
                m.getStudent().getId().equals(g.getHostStudent().getId()),
                m.isPaymentConfirmed(),
                m.getPaymentMethod(),
                m.getJoinedAt(),
                m.getPaidAt()
        )).toList();

        return new GroupOrderDto(
                g.getId(),
                g.getGroupName(),
                g.getInviteCode(),
                "http://localhost:5173/groups/join?code=" + g.getInviteCode(),
                StudentDto.from(g.getHostStudent()),
                CollegeDto.from(g.getCollege()),
                RestaurantDto.from(g.getRestaurant()),
                g.getDeliveryLocation(),
                g.getMaxMembers(),
                g.getMinOrderValue(),
                g.getAppliedCouponCode(),
                g.getDeadlineAt(),
                g.getStatus().name(),
                memberDtos,
                memberDtos.size(),
                itemCount,
                subtotal,
                g.getCreatedAt()
        );
    }

    private String generateUniqueCode() {
        for (int attempt = 0; attempt < 20; attempt++) {
            StringBuilder sb = new StringBuilder("CB-");
            for (int i = 0; i < 6; i++) {
                sb.append(CODE_CHARS.charAt(random.nextInt(CODE_CHARS.length())));
            }
            String code = sb.toString();
            if (groupOrderRepository.findByInviteCodeIgnoreCase(code).isEmpty()) {
                return code;
            }
        }
        return "CB-" + System.currentTimeMillis() % 1000000;
    }

    private static class OptionalStudent {
        final Student student;
        OptionalStudent(java.util.Optional<Student> opt) {
            this.student = opt.orElse(null);
        }
    }
}
