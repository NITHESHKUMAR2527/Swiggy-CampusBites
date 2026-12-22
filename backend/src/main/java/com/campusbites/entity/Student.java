package com.campusbites.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "students")
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "college_id", nullable = false)
    private College college;

    @Column(nullable = false, length = 100)
    private String department;

    @Column(name = "year_of_study", nullable = false, length = 40)
    private String yearOfStudy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Enums.Role role = Enums.Role.STUDENT;

    @Column(name = "reward_points", nullable = false)
    private Integer rewardPoints = 0;

    @Column(name = "total_money_saved", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalMoneySaved = BigDecimal.ZERO;

    @Column(name = "referral_code", nullable = false, unique = true, length = 32)
    private String referralCode;

    @Column(name = "is_demo_account", nullable = false)
    private boolean demoAccount = false;

    @Column(name = "avatar_color", nullable = false, length = 20)
    private String avatarColor = "#FC8019";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    public void onUpdate() { this.updatedAt = Instant.now(); }

    public Student() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public College getCollege() { return college; }
    public void setCollege(College college) { this.college = college; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getYearOfStudy() { return yearOfStudy; }
    public void setYearOfStudy(String yearOfStudy) { this.yearOfStudy = yearOfStudy; }
    public Enums.Role getRole() { return role; }
    public void setRole(Enums.Role role) { this.role = role; }
    public Integer getRewardPoints() { return rewardPoints; }
    public void setRewardPoints(Integer rewardPoints) { this.rewardPoints = rewardPoints; }
    public BigDecimal getTotalMoneySaved() { return totalMoneySaved; }
    public void setTotalMoneySaved(BigDecimal totalMoneySaved) { this.totalMoneySaved = totalMoneySaved; }
    public String getReferralCode() { return referralCode; }
    public void setReferralCode(String referralCode) { this.referralCode = referralCode; }
    public boolean isDemoAccount() { return demoAccount; }
    public void setDemoAccount(boolean demoAccount) { this.demoAccount = demoAccount; }
    public String getAvatarColor() { return avatarColor; }
    public void setAvatarColor(String avatarColor) { this.avatarColor = avatarColor; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
