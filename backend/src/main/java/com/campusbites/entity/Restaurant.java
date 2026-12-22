package com.campusbites.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "restaurants")
public class Restaurant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(name = "cuisine_tags", nullable = false, length = 300)
    private String cuisineTags;

    @Column(name = "image_url", length = 400)
    private String imageUrl;

    @Column(nullable = false, precision = 2, scale = 1)
    private BigDecimal rating = BigDecimal.valueOf(4.2);

    @Column(name = "review_count", nullable = false)
    private Integer reviewCount = 120;

    @Column(name = "delivery_time_mins", nullable = false)
    private Integer deliveryTimeMins = 25;

    @Column(name = "price_range", nullable = false, length = 30)
    private String priceRange = "₹100-₹250";

    @Column(name = "avg_cost_for_one", nullable = false, precision = 8, scale = 2)
    private BigDecimal avgCostForOne = BigDecimal.valueOf(150);

    @Column(name = "is_pure_veg", nullable = false)
    private boolean pureVeg = false;

    @Column(name = "is_open", nullable = false)
    private boolean open = true;

    @Column(name = "demo_source_label", nullable = false, length = 80)
    private String demoSourceLabel = "DEMO_CATALOG";

    @Column(name = "external_ref_id", length = 100)
    private String externalRefId;

    @Column(name = "delivery_fee", nullable = false, precision = 8, scale = 2)
    private BigDecimal deliveryFee = BigDecimal.valueOf(30);

    @Column(name = "platform_fee", nullable = false, precision = 8, scale = 2)
    private BigDecimal platformFee = BigDecimal.valueOf(10);

    @Column(name = "tax_flat", nullable = false, precision = 8, scale = 2)
    private BigDecimal taxFlat = BigDecimal.valueOf(10);

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Restaurant() {}

    public List<String> getCuisineList() {
        if (cuisineTags == null || cuisineTags.isBlank()) return List.of();
        return Arrays.stream(cuisineTags.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getCuisineTags() { return cuisineTags; }
    public void setCuisineTags(String cuisineTags) { this.cuisineTags = cuisineTags; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public BigDecimal getRating() { return rating; }
    public void setRating(BigDecimal rating) { this.rating = rating; }
    public Integer getReviewCount() { return reviewCount; }
    public void setReviewCount(Integer reviewCount) { this.reviewCount = reviewCount; }
    public Integer getDeliveryTimeMins() { return deliveryTimeMins; }
    public void setDeliveryTimeMins(Integer deliveryTimeMins) { this.deliveryTimeMins = deliveryTimeMins; }
    public String getPriceRange() { return priceRange; }
    public void setPriceRange(String priceRange) { this.priceRange = priceRange; }
    public BigDecimal getAvgCostForOne() { return avgCostForOne; }
    public void setAvgCostForOne(BigDecimal avgCostForOne) { this.avgCostForOne = avgCostForOne; }
    public boolean isPureVeg() { return pureVeg; }
    public void setPureVeg(boolean pureVeg) { this.pureVeg = pureVeg; }
    public boolean isOpen() { return open; }
    public void setOpen(boolean open) { this.open = open; }
    public String getDemoSourceLabel() { return demoSourceLabel; }
    public void setDemoSourceLabel(String demoSourceLabel) { this.demoSourceLabel = demoSourceLabel; }
    public String getExternalRefId() { return externalRefId; }
    public void setExternalRefId(String externalRefId) { this.externalRefId = externalRefId; }
    public BigDecimal getDeliveryFee() { return deliveryFee; }
    public void setDeliveryFee(BigDecimal deliveryFee) { this.deliveryFee = deliveryFee; }
    public BigDecimal getPlatformFee() { return platformFee; }
    public void setPlatformFee(BigDecimal platformFee) { this.platformFee = platformFee; }
    public BigDecimal getTaxFlat() { return taxFlat; }
    public void setTaxFlat(BigDecimal taxFlat) { this.taxFlat = taxFlat; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
}
