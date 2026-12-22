package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.*;
import com.campusbites.exception.ApiException;
import com.campusbites.integration.SwiggyIntegrationService;
import com.campusbites.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

@Service
public class OrderService {
    private final GroupOrderRepository groupOrderRepository;
    private final CartItemRepository cartItemRepository;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final PaymentRepository paymentRepository;
    private final StudentRepository studentRepository;
    private final BillSplitService billSplitService;
    private final RewardService rewardService;
    private final SwiggyIntegrationService swiggyIntegrationService;

    public OrderService(
            GroupOrderRepository groupOrderRepository,
            CartItemRepository cartItemRepository,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            PaymentRepository paymentRepository,
            StudentRepository studentRepository,
            BillSplitService billSplitService,
            RewardService rewardService,
            SwiggyIntegrationService swiggyIntegrationService
    ) {
        this.groupOrderRepository = groupOrderRepository;
        this.cartItemRepository = cartItemRepository;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.paymentRepository = paymentRepository;
        this.studentRepository = studentRepository;
        this.billSplitService = billSplitService;
        this.rewardService = rewardService;
        this.swiggyIntegrationService = swiggyIntegrationService;
    }

    @Transactional
    public OrderDto checkout(Long groupId) {
        GroupOrder group = groupOrderRepository.findById(groupId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Group order not found."));

        Optional<Order> existing = orderRepository.findByGroupOrderId(groupId);
        if (existing.isPresent()) {
            return toDto(existing.get());
        }

        BillSplitResponse bill = billSplitService.calculateBill(group);
        if (bill.splits().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot place an order with an empty group cart.");
        }

        String orderNumber = "CB-" + (100000 + new Random().nextInt(900000));
        var placementResult = swiggyIntegrationService.placeOrder(
                orderNumber, group.getRestaurant().getExternalRefId(), group.getDeliveryLocation()
        );

        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setGroupOrder(group);
        order.setRestaurant(group.getRestaurant());
        order.setCollege(group.getCollege());
        order.setDeliveryLocation(group.getDeliveryLocation());
        order.setSubtotal(bill.foodSubtotal());
        order.setDeliveryFee(bill.deliveryFee());
        order.setPlatformFee(bill.platformFee());
        order.setTaxes(bill.taxes());
        order.setDiscountAmount(bill.groupDiscount());
        order.setAppliedCouponCode(bill.discountProgress().appliedRuleCode());
        order.setFinalTotal(bill.finalGroupBill());
        order.setTrackingStage(Enums.TrackingStage.ORDER_CONFIRMED);
        order.setTrackingUpdatedAt(Instant.now());
        order.setSimulated(placementResult.simulated());
        Order savedOrder = orderRepository.save(order);

        int groupSize = bill.splits().size();
        for (StudentSplitDto split : bill.splits()) {
            Student student = studentRepository.findById(split.studentId()).orElseThrow();
            // Distribute student's charge/discount share across their line items proportionally
            int itemCount = split.items().size();
            for (int i = 0; i < itemCount; i++) {
                CartItemDto ci = split.items().get(i);
                OrderItem oi = new OrderItem();
                oi.setOrder(savedOrder);
                oi.setStudent(student);
                MenuItem menuRef = new MenuItem();
                menuRef.setId(ci.menuItemId());
                oi.setMenuItem(menuRef);
                oi.setItemNameSnapshot(ci.itemName());
                oi.setQuantity(ci.quantity());
                oi.setUnitPrice(ci.unitPrice());
                oi.setLineTotal(ci.lineTotal());
                if (i == 0) {
                    oi.setShareOfCharges(split.sharedCharges());
                    oi.setShareOfDiscount(split.discountShare());
                    oi.setFinalPayable(ci.lineTotal().add(split.sharedCharges()).subtract(split.discountShare()));
                } else {
                    oi.setShareOfCharges(BigDecimal.ZERO);
                    oi.setShareOfDiscount(BigDecimal.ZERO);
                    oi.setFinalPayable(ci.lineTotal());
                }
                orderItemRepository.save(oi);
            }

            Payment p = new Payment();
            p.setOrder(savedOrder);
            p.setGroupOrder(group);
            p.setStudent(student);
            p.setFoodSubtotal(split.foodSubtotal());
            p.setSharedCharges(split.sharedCharges());
            p.setDiscountShare(split.discountShare());
            p.setFinalAmount(split.finalPayable());
            p.setStatus(Enums.PaymentStatus.SIMULATED_PAID);
            p.setMethod(split.paymentMethod() != null ? split.paymentMethod() : "UPI_DEMO");
            p.setReferenceId("SIM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            p.setPaidAt(Instant.now());
            paymentRepository.save(p);

            // Award simulated CampusBites points & savings
            rewardService.awardForCompletedGroupOrder(student, split.discountShare(), groupSize);
        }

        group.setStatus(Enums.GroupStatus.ORDER_PLACED);
        groupOrderRepository.save(group);
        return toDto(savedOrder);
    }

    @Transactional
    public OrderTrackingResponse advanceTracking(Long orderId) {
        Order order = getEntity(orderId);
        Enums.TrackingStage next = order.getTrackingStage().next();
        order.setTrackingStage(next);
        order.setTrackingUpdatedAt(Instant.now());
        orderRepository.save(order);

        if (next == Enums.TrackingStage.DELIVERED) {
            GroupOrder group = order.getGroupOrder();
            group.setStatus(Enums.GroupStatus.DELIVERED);
            groupOrderRepository.save(group);
        }
        return getTracking(orderId);
    }

    public OrderTrackingResponse getTracking(Long orderId) {
        Order order = getEntity(orderId);
        Enums.TrackingStage current = order.getTrackingStage();
        int currentIdx = current.ordinal();

        record Meta(Enums.TrackingStage stage, String label, String desc) {}
        List<Meta> metas = List.of(
                new Meta(Enums.TrackingStage.ORDER_CONFIRMED, "Order Confirmed", "Group order locked and simulated ticket created."),
                new Meta(Enums.TrackingStage.RESTAURANT_PREPARING, "Restaurant Preparing", order.getRestaurant().getName() + " is preparing everyone's dishes together."),
                new Meta(Enums.TrackingStage.FOOD_PICKED_UP, "Food Picked Up", "Simulated delivery partner collected the combined order."),
                new Meta(Enums.TrackingStage.ON_THE_WAY, "Delivery Partner on the Way", "Heading to " + order.getDeliveryLocation() + " (no live GPS simulated)."),
                new Meta(Enums.TrackingStage.DELIVERED, "Delivered", "Enjoy your meal together with your squad!")
        );

        List<TrackingStepDto> steps = metas.stream().map(m -> new TrackingStepDto(
                m.stage.name(),
                m.label,
                m.desc,
                m.stage.ordinal() <= currentIdx,
                m.stage.ordinal() == currentIdx
        )).toList();

        return new OrderTrackingResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getGroupOrder().getGroupName(),
                order.getRestaurant().getName(),
                order.getDeliveryLocation(),
                current.name(),
                order.getTrackingUpdatedAt(),
                order.isSimulated(),
                "SIMULATED TRACKING: Stage progression is simulated for the hackathon demo. No live GPS data or real Swiggy fulfillment is claimed.",
                steps
        );
    }

    public List<OrderDto> listAll() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream().map(this::toDto).toList();
    }

    public OrderDto getById(Long id) {
        return toDto(getEntity(id));
    }

    private Order getEntity(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));
    }

    public OrderDto toDto(Order o) {
        List<OrderItemDto> items = orderItemRepository.findByOrderId(o.getId()).stream().map(oi ->
                new OrderItemDto(
                        oi.getId(), oi.getStudent().getId(), oi.getStudent().getName(),
                        oi.getMenuItem().getId(), oi.getItemNameSnapshot(), oi.getQuantity(),
                        oi.getUnitPrice(), oi.getLineTotal(), oi.getShareOfCharges(),
                        oi.getShareOfDiscount(), oi.getFinalPayable()
                )).toList();

        List<PaymentDto> payments = paymentRepository.findByOrderId(o.getId()).stream().map(p ->
                new PaymentDto(
                        p.getId(), p.getStudent().getId(), p.getStudent().getName(),
                        p.getFoodSubtotal(), p.getSharedCharges(), p.getDiscountShare(),
                        p.getFinalAmount(), p.getStatus().name(), p.getMethod(),
                        p.getReferenceId(), p.getPaidAt()
                )).toList();

        return new OrderDto(
                o.getId(), o.getOrderNumber(), o.getGroupOrder().getId(),
                o.getGroupOrder().getGroupName(), o.getRestaurant().getName(),
                o.getRestaurant().getImageUrl(), o.getCollege().getName(),
                o.getDeliveryLocation(), o.getSubtotal(), o.getDeliveryFee(),
                o.getPlatformFee(), o.getTaxes(), o.getDiscountAmount(),
                o.getAppliedCouponCode(), o.getFinalTotal(),
                o.getTrackingStage().name(), o.getTrackingUpdatedAt(),
                o.isSimulated(), o.getCreatedAt(), items, payments
        );
    }
}
