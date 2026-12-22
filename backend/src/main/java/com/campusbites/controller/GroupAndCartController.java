package com.campusbites.controller;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.GroupOrder;
import com.campusbites.entity.Student;
import com.campusbites.service.*;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class GroupAndCartController {
    private final GroupOrderService groupOrderService;
    private final CartService cartService;
    private final BillSplitService billSplitService;
    private final OrderService orderService;
    private final AuthService authService;

    public GroupAndCartController(
            GroupOrderService groupOrderService,
            CartService cartService,
            BillSplitService billSplitService,
            OrderService orderService,
            AuthService authService
    ) {
        this.groupOrderService = groupOrderService;
        this.cartService = cartService;
        this.billSplitService = billSplitService;
        this.orderService = orderService;
        this.authService = authService;
    }

    @PostMapping("/groups")
    public GroupOrderDto createGroup(@Valid @RequestBody CreateGroupRequest req) {
        return groupOrderService.createGroup(req, authService.getCurrentStudentOrDefault());
    }

    @GetMapping("/groups")
    public List<GroupOrderDto> listGroups() {
        return groupOrderService.listAll();
    }

    @GetMapping("/groups/{id}")
    public GroupOrderDto getGroup(@PathVariable Long id) {
        return groupOrderService.getById(id);
    }

    @PostMapping("/groups/join")
    public GroupOrderDto joinGroup(@Valid @RequestBody JoinGroupRequest req) {
        return groupOrderService.joinByCode(req.inviteCode(), authService.getCurrentStudentOrDefault());
    }

    @PostMapping("/groups/{id}/invite")
    public Map<String, String> getInvite(@PathVariable Long id) {
        GroupOrderDto g = groupOrderService.getById(id);
        return Map.of(
                "inviteCode", g.inviteCode(),
                "shareLink", g.shareLink(),
                "message", "Join my CampusBites group order '" + g.groupName() + "' with code: " + g.inviteCode()
        );
    }

    @PostMapping("/groups/{id}/demo-friends")
    public GroupOrderDto addDemoFriends(
            @PathVariable Long id,
            @RequestParam(defaultValue = "true") boolean populateItems
    ) {
        return groupOrderService.simulateDemoFriends(id, populateItems);
    }

    @PostMapping("/groups/{id}/coupon")
    public BillSplitResponse applyCoupon(@PathVariable Long id, @RequestBody ApplyCouponRequest req) {
        groupOrderService.applyCoupon(id, req.couponCode());
        return billSplitService.calculateBill(groupOrderService.getEntity(id));
    }

    @PostMapping("/groups/{id}/payments/confirm")
    public GroupOrderDto confirmPayment(@PathVariable Long id, @RequestBody(required = false) ConfirmPaymentRequest req) {
        Student caller = authService.getCurrentStudentOrDefault();
        Long targetId = req != null ? req.studentId() : caller.getId();
        String method = req != null ? req.paymentMethod() : "UPI_DEMO";
        return groupOrderService.confirmPayment(id, targetId, method, caller);
    }

    @PostMapping("/groups/{id}/payments/confirm-all")
    public GroupOrderDto confirmAllPayments(@PathVariable Long id) {
        return groupOrderService.confirmAllDemoPayments(id);
    }

    // ---- Cart ----
    @PostMapping("/groups/{id}/cart/items")
    public GroupCartResponse addCartItem(@PathVariable Long id, @Valid @RequestBody AddCartItemRequest req) {
        return cartService.addItem(id, req, authService.getCurrentStudentOrDefault());
    }

    @GetMapping("/groups/{id}/cart")
    public GroupCartResponse getCart(@PathVariable Long id) {
        return cartService.getGroupCart(id);
    }

    @PutMapping("/cart/items/{id}")
    public GroupCartResponse updateCartItem(@PathVariable Long id, @Valid @RequestBody UpdateCartItemRequest req) {
        return cartService.updateItem(id, req, authService.getCurrentStudentOrDefault());
    }

    @DeleteMapping("/cart/items/{id}")
    public GroupCartResponse deleteCartItem(@PathVariable Long id) {
        return cartService.deleteItem(id, authService.getCurrentStudentOrDefault());
    }

    // ---- Bill Split & Checkout ----
    @GetMapping("/groups/{id}/bill")
    public BillSplitResponse getBill(@PathVariable Long id) {
        GroupOrder g = groupOrderService.getEntity(id);
        return billSplitService.calculateBill(g);
    }

    @PostMapping("/groups/{id}/checkout")
    public OrderDto checkout(@PathVariable Long id) {
        return orderService.checkout(id);
    }
}
