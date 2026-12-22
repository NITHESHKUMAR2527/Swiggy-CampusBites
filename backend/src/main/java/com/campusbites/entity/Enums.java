package com.campusbites.entity;

public class Enums {
    public enum Role {
        STUDENT,
        ADMIN
    }

    public enum GroupStatus {
        WAITING_FOR_MEMBERS,
        ORDERING_IN_PROGRESS,
        PAYMENT_PENDING,
        ORDER_PLACED,
        DELIVERED,
        CANCELLED
    }

    public enum TrackingStage {
        ORDER_CONFIRMED,
        RESTAURANT_PREPARING,
        FOOD_PICKED_UP,
        ON_THE_WAY,
        DELIVERED;

        public TrackingStage next() {
            TrackingStage[] vals = values();
            int idx = this.ordinal();
            return idx < vals.length - 1 ? vals[idx + 1] : this;
        }
    }

    public enum PaymentStatus {
        PENDING,
        SIMULATED_PAID
    }

    public enum RewardType {
        ACHIEVEMENT,
        ORDER_BONUS,
        REFERRAL
    }
}
