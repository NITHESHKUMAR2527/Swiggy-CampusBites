package com.campusbites.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "colleges")
public class College {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 150)
    private String name;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 100)
    private String state = "Tamil Nadu";

    @Column(name = "delivery_locations", nullable = false, length = 1000)
    private String deliveryLocations;

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public College() {}

    public College(String name, String city, String state, String deliveryLocations) {
        this.name = name;
        this.city = city;
        this.state = state;
        this.deliveryLocations = deliveryLocations;
    }

    public List<String> getDeliveryLocationList() {
        if (deliveryLocations == null || deliveryLocations.isBlank()) return List.of();
        return Arrays.stream(deliveryLocations.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getDeliveryLocations() { return deliveryLocations; }
    public void setDeliveryLocations(String deliveryLocations) { this.deliveryLocations = deliveryLocations; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public Instant getCreatedAt() { return createdAt; }
}
