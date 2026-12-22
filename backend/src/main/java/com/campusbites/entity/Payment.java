package com.campusbites.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "payments")
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "group_order_id", nullable = false)
    private GroupOrder groupOrder;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "food_subtotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal foodSubtotal;

    @Column(name = "shared_charges", nullable = false, precision = 10, scale = 2)
    private BigDecimal sharedCharges;

    @Column(name = "discount_share", nullable = false, precision = 10, scale = 2)
    private BigDecimal discountShare;

    @Column(name = "final_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal finalAmount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Enums.PaymentStatus status = Enums.PaymentStatus.SIMULATED_PAID;

    @Column(nullable = false, length = 40)
    private String method = "UPI_DEMO";

    @Column(name = "reference_id", nullable = false, length = 60)
    private String referenceId;

    @Column(name = "paid_at", nullable = false)
    private Instant paidAt = Instant.now();

    public Payment() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public GroupOrder getGroupOrder() { return groupOrder; }
    public void setGroupOrder(GroupOrder groupOrder) { this.groupOrder = groupOrder; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public BigDecimal getFoodSubtotal() { return foodSubtotal; }
    public void setFoodSubtotal(BigDecimal foodSubtotal) { this.foodSubtotal = foodSubtotal; }
    public BigDecimal getSharedCharges() { return sharedCharges; }
    public void setSharedCharges(BigDecimal sharedCharges) { this.sharedCharges = sharedCharges; }
    public BigDecimal getDiscountShare() { return discountShare; }
    public void setDiscountShare(BigDecimal discountShare) { this.discountShare = discountShare; }
    public BigDecimal getFinalAmount() { return finalAmount; }
    public void setFinalAmount(BigDecimal finalAmount) { this.finalAmount = finalAmount; }
    public Enums.PaymentStatus getStatus() { return status; }
    public void setStatus(Enums.PaymentStatus status) { this.status = status; }
    public String getMethod() { return method; }
    public void setMethod(String method) { this.method = method; }
    public String getReferenceId() { return referenceId; }
    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
    public Instant getPaidAt() { return paidAt; }
    public void setPaidAt(Instant paidAt) { this.paidAt = paidAt; }
}
