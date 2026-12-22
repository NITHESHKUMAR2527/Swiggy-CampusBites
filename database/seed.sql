-- =====================================================================
-- Swiggy CampusBites - MySQL 8.0 Sample Seed Data (DEMO DATA)
-- Note: All passwords in demo accounts use BCrypt hash of "demo123"
--       Spring Boot DemoDataSeeder also seeds this automatically for H2/MySQL
-- =====================================================================

USE campusbites;

INSERT INTO colleges (id, name, city, state, delivery_locations) VALUES
(1, 'ABC Engineering College', 'Chennai', 'Tamil Nadu',
 'Main College Gate,Hostel Block A,Hostel Block B,Library Lawn,CSE Block Portico,Sports Complex'),
(2, 'SRM Institute of Science', 'Kattankulathur', 'Tamil Nadu',
 'Tech Park Entrance,Main Arch Gate,Nelson Mandela Hostel,University Building'),
(3, 'PSG College of Technology', 'Coimbatore', 'Tamil Nadu',
 'Main Gate,Peelamedu Hostel,A-Block Lawn,Placement Cell')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Configurable CampusBites prototype discount tiers & squad coupon
INSERT INTO coupons (id, code, title, description, min_order_value, discount_amount, min_members, is_auto_tier, is_demo_offer, active) VALUES
(1, 'TIER20', 'Group Saver ₹20', 'Hypothetical demo offer: Save ₹20 on group orders above ₹500', 500.00, 20.00, 1, TRUE, TRUE, TRUE),
(2, 'TIER50', 'Squad Saver ₹50', 'Hypothetical demo offer: Save ₹50 on group orders above ₹800', 800.00, 50.00, 1, TRUE, TRUE, TRUE),
(3, 'TIER100', 'Mega Campus Saver ₹100', 'Hypothetical demo offer: Save ₹100 on group orders above ₹1200', 1200.00, 100.00, 1, TRUE, TRUE, TRUE),
(4, 'LUNCH50', 'Hackathon Squad Bonus ₹50', 'Demo prototype offer: Flat ₹50 off on 5+ member orders above ₹500', 500.00, 50.00, 5, FALSE, TRUE, TRUE)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- Sample password hash for "demo123" (generated with BCrypt cost 10)
-- Note: For guaranteed matching hash, start Spring Boot backend which seeds via BCryptPasswordEncoder
INSERT INTO students (id, name, email, password_hash, college_id, department, year_of_study, role, reward_points, total_money_saved, referral_code, is_demo_account, avatar_color) VALUES
(1, 'Nithi', 'nithi@campusbites.demo', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5j6E2x9M1tS6V8n8eJ1f8r4K2', 1, 'Computer Science', '3rd Year', 'STUDENT', 180, 145.00, 'CB-NITHI50', TRUE, '#FC8019'),
(2, 'Aarav', 'aarav@campusbites.demo', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5j6E2x9M1tS6V8n8eJ1f8r4K2', 1, 'Computer Science', '3rd Year', 'STUDENT', 120, 92.00, 'CB-AARAV30', TRUE, '#2563EB'),
(3, 'Karthik', 'karthik@campusbites.demo', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5j6E2x9M1tS6V8n8eJ1f8r4K2', 1, 'Information Tech', '3rd Year', 'STUDENT', 95, 78.00, 'CB-KARTHIK', TRUE, '#16A34A'),
(4, 'Priya', 'priya@campusbites.demo', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5j6E2x9M1tS6V8n8eJ1f8r4K2', 1, 'Computer Science', '3rd Year', 'STUDENT', 150, 118.00, 'CB-PRIYA25', TRUE, '#9333EA'),
(5, 'Rohan', 'rohan@campusbites.demo', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5j6E2x9M1tS6V8n8eJ1f8r4K2', 1, 'Electronics', '2nd Year', 'STUDENT', 80, 64.00, 'CB-ROHAN10', TRUE, '#DC2626'),
(6, 'CampusBites Admin', 'admin@campusbites.demo', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5E0k5j6E2x9M1tS6V8n8eJ1f8r4K2', 1, 'Administration', 'Staff', 'ADMIN', 0, 0.00, 'CB-ADMIN01', TRUE, '#1C1E21')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO restaurants (id, name, description, cuisine_tags, image_url, rating, review_count, delivery_time_mins, price_range, avg_cost_for_one, is_pure_veg, demo_source_label, external_ref_id, delivery_fee, platform_fee, tax_flat) VALUES
(1, 'Campus Food Hub', 'Student-favorite multi-cuisine hub known for burgers, pizzas, wok rice & pocket-friendly rolls.', 'Burgers,Pizza,Snacks,North Indian', '/images/hero-feast.jpg', 4.5, 842, 22, '₹70-₹180', 130.00, FALSE, 'DEMO_CATALOG', 'MOCK-SWG-101', 30.00, 10.00, 10.00),
(2, 'Madras Dosa Corner', 'Crispy ghee roasts, idli-vada combos, and steaming filter coffee crafted for early morning lectures.', 'South Indian,Beverages,Snacks', '/images/south-indian.jpg', 4.6, 610, 18, '₹50-₹140', 95.00, TRUE, 'DEMO_CATALOG', 'MOCK-SWG-102', 25.00, 8.00, 7.00),
(3, 'Nizam Spice Biryani', 'Slow-cooked dum biryani, kebabs, and creamy raita combos priced right for hostel squad nights.', 'Biryani,North Indian', '/images/biryani.jpg', 4.4, 975, 28, '₹110-₹220', 160.00, FALSE, 'DEMO_CATALOG', 'MOCK-SWG-103', 30.00, 10.00, 10.00),
(4, 'Slice & Melt Pizzeria', 'Wood-fired cheesy pizzas, garlic breadsticks, and iced shakes perfect for late-night study jams.', 'Pizza,Snacks,Beverages', '/images/veg-pizza.jpg', 4.3, 430, 25, '₹90-₹210', 145.00, TRUE, 'DEMO_CATALOG', 'MOCK-SWG-104', 28.00, 10.00, 8.00),
(5, 'Wok Express Canteen', 'High-flame fried rice, schezwan noodles, and momos served fast near Main College Gate.', 'Snacks,Biryani,North Indian', '/images/fried-rice.jpg', 4.2, 520, 20, '₹80-₹170', 125.00, FALSE, 'DEMO_CATALOG', 'MOCK-SWG-105', 25.00, 8.00, 7.00),
(6, 'Chai & Chill Cafe', 'Cold coffee, masala chai flasks, puff pastries, and grilled sandwiches for project sprints.', 'Beverages,Snacks,Burgers', '/images/beverages.jpg', 4.7, 730, 15, '₹40-₹120', 80.00, TRUE, 'DEMO_CATALOG', 'MOCK-SWG-106', 20.00, 5.00, 5.00)
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO menu_items (id, restaurant_id, name, description, category, price, is_veg, image_url, is_popular, tags) VALUES
-- Campus Food Hub (id=1) — contains exact hackathon demo scenario items!
(1, 1, 'Chicken Burger', 'Crispy spiced chicken patty with cheddar cheese, lettuce & house peri-peri mayo.', 'Burgers', 120.00, FALSE, '/images/chicken-burger.jpg', TRUE, 'bestseller,filling,spicy'),
(2, 1, 'Veg Pizza', '7-inch cheesy crust topped with sweet corn, capsicum, red onions & olives.', 'Pizza', 150.00, TRUE, '/images/veg-pizza.jpg', TRUE, 'bestseller,shareable,cheesy'),
(3, 1, 'Chicken Fried Rice', 'Wok-tossed basmati rice with tender chicken, crunchy veggies & soy-garlic glaze.', 'Snacks', 140.00, FALSE, '/images/fried-rice.jpg', TRUE, 'filling,combo,spicy'),
(4, 1, 'Paneer Roll', 'Smoky tandoori paneer wrapped in flaky paratha with mint chutney & pickled onions.', 'North Indian', 100.00, TRUE, '/images/paneer-roll.jpg', TRUE, 'quick,budget,protein'),
(5, 1, 'French Fries', 'Golden salted crinkle fries tossed with mild masala dust and ketchup dip.', 'Snacks', 70.00, TRUE, '/images/paneer-roll.jpg', TRUE, 'side,budget,crunchy'),
(6, 1, 'Classic Cold Coffee', 'Chilled espresso-blended creamy milk topped with chocolate drizzle.', 'Beverages', 65.00, TRUE, '/images/beverages.jpg', FALSE, 'drink,chilled,budget'),
(7, 1, 'Paneer Butter Masala Bowl', 'Rich tomato-butter gravy with soft paneer served over jeera rice.', 'North Indian', 145.00, TRUE, '/images/north-indian.jpg', TRUE, 'meal,comfort'),
(8, 1, 'Chicken Dum Biryani Mini', 'Single-serve fragrant biryani with one tender chicken piece & cooling raita.', 'Biryani', 135.00, FALSE, '/images/biryani.jpg', TRUE, 'bestseller,filling'),
-- Madras Dosa Corner (id=2)
(9, 2, 'Masala Dosa', 'Golden crisp dosa filled with spiced potato masala, sambar & 3 chutneys.', 'South Indian', 75.00, TRUE, '/images/south-indian.jpg', TRUE, 'breakfast,budget,classic'),
(10, 2, 'Ghee Roast Dosa', 'Paper-thin crisp dosa brushed with pure desi ghee, served hot.', 'South Indian', 95.00, TRUE, '/images/south-indian.jpg', TRUE, 'classic,crispy'),
(11, 2, 'Idli Vada Combo', '2 fluffy idlis + 1 crispy medu vada with piping hot sambar.', 'South Indian', 60.00, TRUE, '/images/south-indian.jpg', TRUE, 'light,budget,quick'),
(12, 2, 'Filter Coffee', 'Authentic South Indian degree filter coffee with frothy milk.', 'Beverages', 35.00, TRUE, '/images/beverages.jpg', TRUE, 'drink,hot,budget'),
(13, 2, 'Chicken Kothu Parotta', 'Shredded parotta tossed with spiced chicken, egg & salna on a hot tawa.', 'South Indian', 130.00, FALSE, '/images/south-indian.jpg', TRUE, 'filling,spicy,bestseller'),
(14, 2, 'Egg Dosa', 'Crispy dosa layered with spiced beaten egg, pepper & coriander.', 'South Indian', 85.00, FALSE, '/images/south-indian.jpg', FALSE, 'protein,budget'),
-- Nizam Spice Biryani (id=3)
(15, 3, 'Hyderabadi Chicken Biryani', 'Layered saffron basmati rice with marinated chicken, mint & fried onions.', 'Biryani', 165.00, FALSE, '/images/biryani.jpg', TRUE, 'bestseller,spicy,filling'),
(16, 3, 'Egg Biryani', 'Fragrant spiced biryani served with 2 roasted masala eggs & mirchi ka salan.', 'Biryani', 120.00, FALSE, '/images/biryani.jpg', FALSE, 'budget,protein'),
(17, 3, 'Paneer Tikka Biryani', 'Char-grilled paneer cubes layered inside aromatic masala biryani rice.', 'Biryani', 145.00, TRUE, '/images/biryani.jpg', TRUE, 'filling,aromatic'),
(18, 3, 'Veg Dum Biryani', 'Assorted farm vegetables slow-cooked with whole spices and saffron rice.', 'Biryani', 115.00, TRUE, '/images/biryani.jpg', FALSE, 'budget,comfort'),
(19, 3, 'Mango Lassi', 'Thick yogurt smoothie blended with sweet Alphonso mango pulp.', 'Beverages', 55.00, TRUE, '/images/beverages.jpg', FALSE, 'drink,cooling,sweet'),
-- Slice & Melt Pizzeria (id=4)
(20, 4, 'Margherita Classic Pizza', 'Fresh tomato sauce, mozzarella pull, and sweet basil leaves.', 'Pizza', 130.00, TRUE, '/images/veg-pizza.jpg', TRUE, 'classic,budget,cheesy'),
(21, 4, 'Farmhouse Loaded Pizza', 'Loaded with mushrooms, olives, bell peppers & jalapenos.', 'Pizza', 175.00, TRUE, '/images/veg-pizza.jpg', TRUE, 'shareable,cheesy'),
(22, 4, 'Cheesy Garlic Bread', '4 toasted slices brushed with garlic butter & melted mozzarella.', 'Snacks', 85.00, TRUE, '/images/veg-pizza.jpg', FALSE, 'side,shareable'),
(23, 4, 'Peri-Peri Chicken Pizza', 'Spicy peri-peri chicken chunks with onions and double cheese.', 'Pizza', 195.00, FALSE, '/images/veg-pizza.jpg', TRUE, 'spicy,bestseller'),
-- Wok Express Canteen (id=5)
(24, 5, 'Schezwan Chicken Noodles', 'Fiery wok-tossed noodles with shredded chicken and crisp cabbage.', 'Snacks', 130.00, FALSE, '/images/fried-rice.jpg', TRUE, 'spicy,filling'),
(25, 5, 'Veg Fried Rice', 'Light soy-tossed rice with carrots, beans, spring onion & pepper.', 'Snacks', 100.00, TRUE, '/images/fried-rice.jpg', TRUE, 'budget,quick'),
(26, 5, 'Steamed Veg Momos (6 pcs)', 'Soft dumplings stuffed with spiced veggies & fiery red chutney.', 'Snacks', 75.00, TRUE, '/images/fried-rice.jpg', TRUE, 'budget,snack'),
(27, 5, 'Butter Chicken Rice Bowl', 'Creamy tomato chicken curry paired with steaming basmati rice.', 'North Indian', 155.00, FALSE, '/images/north-indian.jpg', TRUE, 'comfort,filling'),
-- Chai & Chill Cafe (id=6)
(28, 6, 'Masala Chai (2 Cups)', 'Strong cardamom-ginger tea brewed the campus way.', 'Beverages', 40.00, TRUE, '/images/beverages.jpg', TRUE, 'hot,budget,group'),
(29, 6, 'Crispy Veg Burger', 'Aloo-herb patty with mint mayo, onion rings & toasted sesame bun.', 'Burgers', 85.00, TRUE, '/images/chicken-burger.jpg', TRUE, 'budget,snack'),
(30, 6, 'Double Cheese Chicken Burger', 'Loaded double-patty chicken burger for serious post-lab cravings.', 'Burgers', 145.00, FALSE, '/images/chicken-burger.jpg', TRUE, 'protein,filling'),
(31, 6, 'Mint Lime Cooler', 'Refreshing fizzy lime drink with crushed mint leaves.', 'Beverages', 45.00, TRUE, '/images/beverages.jpg', FALSE, 'chilled,refreshing'),
(32, 6, 'Paneer Tikka Sandwich', 'Grilled club sandwich packed with spiced paneer & melted cheese.', 'Snacks', 95.00, TRUE, '/images/paneer-roll.jpg', TRUE, 'quick,protein')
ON DUPLICATE KEY UPDATE name = VALUES(name);
