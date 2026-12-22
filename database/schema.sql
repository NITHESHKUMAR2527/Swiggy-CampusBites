-- =====================================================================
-- Swiggy CampusBites - MySQL 8.0 Database Schema
-- Hackathon Prototype: Smart Group Food Ordering for College Students
-- =====================================================================

CREATE DATABASE IF NOT EXISTS campusbites
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE campusbites;

-- Disable FK checks during clean creation
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS rewards;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS customer_orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS group_members;
DROP TABLE IF EXISTS group_orders;
DROP TABLE IF EXISTS coupons;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS restaurants;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS colleges;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Colleges
CREATE TABLE colleges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL DEFAULT 'Tamil Nadu',
    delivery_locations VARCHAR(1000) NOT NULL COMMENT 'Comma-separated campus drop points',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Students
CREATE TABLE students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    college_id BIGINT NOT NULL,
    department VARCHAR(100) NOT NULL,
    year_of_study VARCHAR(40) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT' COMMENT 'STUDENT or ADMIN',
    reward_points INT NOT NULL DEFAULT 0,
    total_money_saved DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    referral_code VARCHAR(32) NOT NULL UNIQUE,
    is_demo_account BOOLEAN NOT NULL DEFAULT FALSE,
    avatar_color VARCHAR(20) NOT NULL DEFAULT '#FC8019',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_students_college FOREIGN KEY (college_id) REFERENCES colleges(id)
) ENGINE=InnoDB;

-- 3. Restaurants
CREATE TABLE restaurants (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500),
    cuisine_tags VARCHAR(300) NOT NULL,
    image_url VARCHAR(400),
    rating DECIMAL(2, 1) NOT NULL DEFAULT 4.2,
    review_count INT NOT NULL DEFAULT 120,
    delivery_time_mins INT NOT NULL DEFAULT 25,
    price_range VARCHAR(20) NOT NULL DEFAULT '₹100-₹250',
    avg_cost_for_one DECIMAL(8, 2) NOT NULL DEFAULT 150.00,
    is_pure_veg BOOLEAN NOT NULL DEFAULT FALSE,
    is_open BOOLEAN NOT NULL DEFAULT TRUE,
    demo_source_label VARCHAR(80) NOT NULL DEFAULT 'DEMO_CATALOG',
    external_ref_id VARCHAR(100),
    delivery_fee DECIMAL(8, 2) NOT NULL DEFAULT 30.00,
    platform_fee DECIMAL(8, 2) NOT NULL DEFAULT 10.00,
    tax_flat DECIMAL(8, 2) NOT NULL DEFAULT 10.00,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Menu Items
CREATE TABLE menu_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    restaurant_id BIGINT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description VARCHAR(500),
    category VARCHAR(60) NOT NULL COMMENT 'Biryani, Pizza, Burgers, South Indian, North Indian, Snacks, Beverages',
    price DECIMAL(8, 2) NOT NULL,
    is_veg BOOLEAN NOT NULL DEFAULT TRUE,
    image_url VARCHAR(400),
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    tags VARCHAR(250),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_menu_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE,
    INDEX idx_menu_category (category),
    INDEX idx_menu_veg (is_veg)
) ENGINE=InnoDB;

-- 5. Coupons / Configurable Group Discount Rules
CREATE TABLE coupons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(40) NOT NULL UNIQUE,
    title VARCHAR(120) NOT NULL,
    description VARCHAR(300) NOT NULL,
    min_order_value DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL,
    min_members INT NOT NULL DEFAULT 1,
    is_auto_tier BOOLEAN NOT NULL DEFAULT TRUE,
    is_demo_offer BOOLEAN NOT NULL DEFAULT TRUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 6. Group Orders
CREATE TABLE group_orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_name VARCHAR(150) NOT NULL,
    invite_code VARCHAR(24) NOT NULL UNIQUE,
    host_student_id BIGINT NOT NULL,
    college_id BIGINT NOT NULL,
    restaurant_id BIGINT NOT NULL,
    delivery_location VARCHAR(200) NOT NULL,
    max_members INT NOT NULL DEFAULT 10,
    min_order_value DECIMAL(10, 2) NOT NULL DEFAULT 500.00,
    applied_coupon_code VARCHAR(40),
    deadline_at TIMESTAMP NOT NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'WAITING_FOR_MEMBERS'
        COMMENT 'WAITING_FOR_MEMBERS, ORDERING_IN_PROGRESS, PAYMENT_PENDING, ORDER_PLACED, DELIVERED, CANCELLED',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_group_host FOREIGN KEY (host_student_id) REFERENCES students(id),
    CONSTRAINT fk_group_college FOREIGN KEY (college_id) REFERENCES colleges(id),
    CONSTRAINT fk_group_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
    INDEX idx_group_invite (invite_code),
    INDEX idx_group_status (status)
) ENGINE=InnoDB;

-- 7. Group Members
CREATE TABLE group_members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_order_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    payment_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    payment_method VARCHAR(40),
    paid_at TIMESTAMP NULL,
    CONSTRAINT fk_member_group FOREIGN KEY (group_order_id) REFERENCES group_orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_member_student FOREIGN KEY (student_id) REFERENCES students(id),
    CONSTRAINT uq_group_student UNIQUE (group_order_id, student_id)
) ENGINE=InnoDB;

-- 8. Cart Items
CREATE TABLE cart_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    group_order_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    menu_item_id BIGINT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(8, 2) NOT NULL,
    note VARCHAR(250),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_cart_group FOREIGN KEY (group_order_id) REFERENCES group_orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_student FOREIGN KEY (student_id) REFERENCES students(id),
    CONSTRAINT fk_cart_menu_item FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
) ENGINE=InnoDB;

-- 9. Placed Orders (named customer_orders to avoid SQL reserved keyword ORDER)
CREATE TABLE customer_orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(40) NOT NULL UNIQUE,
    group_order_id BIGINT NOT NULL,
    restaurant_id BIGINT NOT NULL,
    college_id BIGINT NOT NULL,
    delivery_location VARCHAR(200) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    delivery_fee DECIMAL(10, 2) NOT NULL,
    platform_fee DECIMAL(10, 2) NOT NULL,
    taxes DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) NOT NULL,
    applied_coupon_code VARCHAR(40),
    final_total DECIMAL(10, 2) NOT NULL,
    tracking_stage VARCHAR(40) NOT NULL DEFAULT 'ORDER_CONFIRMED'
        COMMENT 'ORDER_CONFIRMED, RESTAURANT_PREPARING, FOOD_PICKED_UP, ON_THE_WAY, DELIVERED',
    tracking_updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_group FOREIGN KEY (group_order_id) REFERENCES group_orders(id),
    CONSTRAINT fk_order_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants(id),
    CONSTRAINT fk_order_college FOREIGN KEY (college_id) REFERENCES colleges(id)
) ENGINE=InnoDB;

-- 10. Order Items (immutable snapshot of split allocation)
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    menu_item_id BIGINT NOT NULL,
    item_name_snapshot VARCHAR(150) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(8, 2) NOT NULL,
    line_total DECIMAL(10, 2) NOT NULL,
    share_of_charges DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    share_of_discount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    final_payable DECIMAL(10, 2) NOT NULL,
    CONSTRAINT fk_order_item_order FOREIGN KEY (order_id) REFERENCES customer_orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_order_item_student FOREIGN KEY (student_id) REFERENCES students(id),
    CONSTRAINT fk_order_item_menu FOREIGN KEY (menu_item_id) REFERENCES menu_items(id)
) ENGINE=InnoDB;

-- 11. Payments (Simulated per-student split payments)
CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    group_order_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    food_subtotal DECIMAL(10, 2) NOT NULL,
    shared_charges DECIMAL(10, 2) NOT NULL,
    discount_share DECIMAL(10, 2) NOT NULL,
    final_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'SIMULATED_PAID' COMMENT 'PENDING, SIMULATED_PAID',
    method VARCHAR(40) NOT NULL DEFAULT 'UPI_DEMO',
    reference_id VARCHAR(60) NOT NULL,
    paid_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES customer_orders(id) ON DELETE CASCADE,
    CONSTRAINT fk_payment_group FOREIGN KEY (group_order_id) REFERENCES group_orders(id),
    CONSTRAINT fk_payment_student FOREIGN KEY (student_id) REFERENCES students(id)
) ENGINE=InnoDB;

-- 12. Rewards
CREATE TABLE rewards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    code VARCHAR(60) NOT NULL,
    title VARCHAR(140) NOT NULL,
    description VARCHAR(300) NOT NULL,
    points INT NOT NULL,
    reward_type VARCHAR(40) NOT NULL COMMENT 'ACHIEVEMENT, ORDER_BONUS, REFERRAL',
    is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
    awarded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reward_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
) ENGINE=InnoDB;
