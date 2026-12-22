package com.campusbites.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "order_items")
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "menu_item_id", nullable = false)
    private MenuItem menuItem;

    @Column(name = "item_name_snapshot", nullable = false, length = 150)
    private String itemNameSnapshot;

    @Column(nullable = false)
    private Integer quantity;

    @Column(name = "unit_price", nullable = false, precision = 8, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "line_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal lineTotal;

    @Column(name = "share_of_charges", nullable = false, precision = 10, scale = 2)
    private BigDecimal shareOfCharges = BigDecimal.ZERO;

    @Column(name = "share_of_discount", nullable = false, precision = 10, scale = 2)
    private BigDecimal shareOfDiscount = BigDecimal.ZERO;

    @Column(name = "final_payable", nullable = false, precision = 10, scale = 2)
    private BigDecimal finalPayable;

    public OrderItem() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Order getOrder() { return order; }
    public void setOrder(Order order) { this.order = order; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public MenuItem getMenuItem() { return menuItem; }
    public void setMenuItem(MenuItem menuItem) { this.menuItem = menuItem; }
    public String getItemNameSnapshot() { return itemNameSnapshot; }
    public void setItemNameSnapshot(String itemNameSnapshot) { this.itemNameSnapshot = itemNameSnapshot; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public BigDecimal getLineTotal() { return lineTotal; }
    public void setLineTotal(BigDecimal lineTotal) { this.lineTotal = lineTotal; }
    public BigDecimal getShareOfCharges() { return shareOfCharges; }
    public void setShareOfCharges(BigDecimal shareOfCharges) { this.shareOfCharges = shareOfCharges; }
    public BigDecimal getShareOfDiscount() { return shareOfDiscount; }
    public void setShareOfDiscount(BigDecimal shareOfDiscount) { this.shareOfDiscount = shareOfDiscount; }
    public BigDecimal getFinalPayable() { return finalPayable; }
    public void setFinalPayable(BigDecimal finalPayable) { this.finalPayable = finalPayable; }
}
