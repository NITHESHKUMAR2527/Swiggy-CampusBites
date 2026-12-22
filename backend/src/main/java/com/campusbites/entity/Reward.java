package com.campusbites.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "rewards")
public class Reward {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false, length = 60)
    private String code;

    @Column(nullable = false, length = 140)
    private String title;

    @Column(nullable = false, length = 300)
    private String description;

    @Column(nullable = false)
    private Integer points;

    @Enumerated(EnumType.STRING)
    @Column(name = "reward_type", nullable = false, length = 40)
    private Enums.RewardType rewardType;

    @Column(name = "is_simulated", nullable = false)
    private boolean simulated = true;

    @Column(name = "awarded_at", nullable = false, updatable = false)
    private Instant awardedAt = Instant.now();

    public Reward() {}

    public Reward(Student student, String code, String title, String description, Integer points, Enums.RewardType rewardType) {
        this.student = student;
        this.code = code;
        this.title = title;
        this.description = description;
        this.points = points;
        this.rewardType = rewardType;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getPoints() { return points; }
    public void setPoints(Integer points) { this.points = points; }
    public Enums.RewardType getRewardType() { return rewardType; }
    public void setRewardType(Enums.RewardType rewardType) { this.rewardType = rewardType; }
    public boolean isSimulated() { return simulated; }
    public void setSimulated(boolean simulated) { this.simulated = simulated; }
    public Instant getAwardedAt() { return awardedAt; }
}
