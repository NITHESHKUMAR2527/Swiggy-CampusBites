package com.campusbites.controller;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.Coupon;
import com.campusbites.exception.ApiException;
import com.campusbites.repository.CouponRepository;
import com.campusbites.service.AnalyticsService;
import com.campusbites.service.OrderService;
import com.campusbites.service.SmartBiteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OrdersAiAndAdminController {
    private final OrderService orderService;
    private final SmartBiteService smartBiteService;
    private final AnalyticsService analyticsService;
    private final CouponRepository couponRepository;

    public OrdersAiAndAdminController(
            OrderService orderService,
            SmartBiteService smartBiteService,
            AnalyticsService analyticsService,
            CouponRepository couponRepository
    ) {
        this.orderService = orderService;
        this.smartBiteService = smartBiteService;
        this.analyticsService = analyticsService;
        this.couponRepository = couponRepository;
    }

    // ---- Orders & Tracking ----
    @GetMapping("/orders")
    public List<OrderDto> listOrders() {
        return orderService.listAll();
    }

    @GetMapping("/orders/{id}")
    public OrderDto getOrder(@PathVariable Long id) {
        return orderService.getById(id);
    }

    @GetMapping("/orders/{id}/tracking")
    public OrderTrackingResponse tracking(@PathVariable Long id) {
        return orderService.getTracking(id);
    }

    @PostMapping("/orders/{id}/tracking/advance")
    public OrderTrackingResponse advanceTracking(@PathVariable Long id) {
        return orderService.advanceTracking(id);
    }

    // ---- SmartBite AI ----
    @PostMapping("/ai/recommendations")
    public Map<String, Object> recommendations(@Valid @RequestBody AiRecommendationRequest req) {
        return smartBiteService.recommend(req);
    }

    // ---- Coupons (Configurable Discount Rules) ----
    @GetMapping("/coupons")
    public List<CouponDto> listCoupons() {
        return couponRepository.findAll().stream().map(CouponDto::from).toList();
    }

    @PostMapping("/coupons")
    public CouponDto createCoupon(@Valid @RequestBody CreateCouponRequest req) {
        if (couponRepository.findByCodeIgnoreCase(req.code().trim()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Coupon code already exists.");
        }
        Coupon c = new Coupon();
        c.setCode(req.code().trim().toUpperCase());
        c.setTitle(req.title().trim());
        c.setDescription(req.description().trim());
        c.setMinOrderValue(req.minOrderValue());
        c.setDiscountAmount(req.discountAmount());
        c.setMinMembers(req.minMembers());
        c.setAutoTier(req.autoTier());
        c.setDemoOffer(true);
        c.setActive(req.active());
        return CouponDto.from(couponRepository.save(c));
    }

    @PatchMapping("/coupons/{id}/toggle")
    public CouponDto toggleCoupon(@PathVariable Long id) {
        Coupon c = couponRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Coupon not found."));
        c.setActive(!c.isActive());
        return CouponDto.from(couponRepository.save(c));
    }

    // ---- Admin Analytics ----
    @GetMapping("/admin/analytics")
    public AnalyticsResponse analytics() {
        return analyticsService.getAnalytics();
    }
}
