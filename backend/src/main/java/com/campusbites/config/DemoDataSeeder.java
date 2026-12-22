package com.campusbites.config;

import com.campusbites.entity.*;
import com.campusbites.repository.*;
import com.campusbites.service.BillSplitService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

/**
 * Automatically populates realistic Indian college demo data on first boot
 * so both H2 (demo profile) and MySQL work immediately out-of-the-box.
 */
@Component
public class DemoDataSeeder implements CommandLineRunner {
    private final CollegeRepository collegeRepo;
    private final StudentRepository studentRepo;
    private final RestaurantRepository restaurantRepo;
    private final MenuItemRepository menuRepo;
    private final CouponRepository couponRepo;
    private final GroupOrderRepository groupRepo;
    private final GroupMemberRepository memberRepo;
    private final CartItemRepository cartRepo;
    private final OrderRepository orderRepo;
    private final OrderItemRepository orderItemRepo;
    private final PaymentRepository paymentRepo;
    private final RewardRepository rewardRepo;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(
            CollegeRepository collegeRepo, StudentRepository studentRepo,
            RestaurantRepository restaurantRepo, MenuItemRepository menuRepo,
            CouponRepository couponRepo, GroupOrderRepository groupRepo,
            GroupMemberRepository memberRepo, CartItemRepository cartRepo,
            OrderRepository orderRepo, OrderItemRepository orderItemRepo,
            PaymentRepository paymentRepo, RewardRepository rewardRepo,
            PasswordEncoder passwordEncoder
    ) {
        this.collegeRepo = collegeRepo;
        this.studentRepo = studentRepo;
        this.restaurantRepo = restaurantRepo;
        this.menuRepo = menuRepo;
        this.couponRepo = couponRepo;
        this.groupRepo = groupRepo;
        this.memberRepo = memberRepo;
        this.cartRepo = cartRepo;
        this.orderRepo = orderRepo;
        this.orderItemRepo = orderItemRepo;
        this.paymentRepo = paymentRepo;
        this.rewardRepo = rewardRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (collegeRepo.count() > 0) return;

        // 1. Colleges
        College abc = collegeRepo.save(new College(
                "ABC Engineering College", "Chennai", "Tamil Nadu",
                "Main College Gate,Hostel Block A,Hostel Block B,Library Lawn,CSE Block Portico,Sports Complex"
        ));
        collegeRepo.save(new College(
                "SRM Institute of Science", "Kattankulathur", "Tamil Nadu",
                "Tech Park Entrance,Main Arch Gate,Nelson Mandela Hostel,University Building"
        ));
        collegeRepo.save(new College(
                "PSG College of Technology", "Coimbatore", "Tamil Nadu",
                "Main Gate,Peelamedu Hostel,A-Block Lawn,Placement Cell"
        ));

        // 2. Configurable Discount Tiers & Demo Squad Coupon
        couponRepo.saveAll(List.of(
                makeCoupon("TIER20", "Group Saver ₹20", "Hypothetical demo offer: Save ₹20 on orders above ₹500.", "500", "20", 1, true),
                makeCoupon("TIER50", "Squad Saver ₹50", "Hypothetical demo offer: Save ₹50 on orders above ₹800.", "800", "50", 1, true),
                makeCoupon("TIER100", "Mega Campus Saver ₹100", "Hypothetical demo offer: Save ₹100 on orders above ₹1200.", "1200", "100", 1, true),
                makeCoupon("LUNCH50", "Hackathon Squad Bonus ₹50", "Demo offer: Flat ₹50 off for 5+ member orders above ₹500.", "500", "50", 5, false)
        ));

        // 3. Demo Students (password for all demo accounts: demo123)
        String demoHash = passwordEncoder.encode("demo123");
        Student nithi = makeStudent("Nithi", "nithi@campusbites.demo", demoHash, abc, "Computer Science", "3rd Year", Enums.Role.STUDENT, 180, "145.00", "CB-NITHI50", "#FC8019");
        Student aarav = makeStudent("Aarav (Friend 1)", "aarav@campusbites.demo", demoHash, abc, "Computer Science", "3rd Year", Enums.Role.STUDENT, 120, "92.00", "CB-AARAV30", "#2563EB");
        Student karthik = makeStudent("Karthik (Friend 2)", "karthik@campusbites.demo", demoHash, abc, "Information Tech", "3rd Year", Enums.Role.STUDENT, 95, "78.00", "CB-KARTHIK", "#16A34A");
        Student priya = makeStudent("Priya (Friend 3)", "priya@campusbites.demo", demoHash, abc, "Computer Science", "3rd Year", Enums.Role.STUDENT, 150, "118.00", "CB-PRIYA25", "#9333EA");
        Student rohan = makeStudent("Rohan (Friend 4)", "rohan@campusbites.demo", demoHash, abc, "Electronics", "2nd Year", Enums.Role.STUDENT, 80, "64.00", "CB-ROHAN10", "#DC2626");
        makeStudent("CampusBites Admin", "admin@campusbites.demo", demoHash, abc, "Administration", "Staff", Enums.Role.ADMIN, 0, "0.00", "CB-ADMIN01", "#1C1E21");

        // 4. Restaurants
        Restaurant hub = makeRest("Campus Food Hub", "Student-favorite multi-cuisine hub known for burgers, pizzas, wok rice & pocket-friendly rolls.", "Burgers,Pizza,Snacks,North Indian", "/images/hero-feast.jpg", "4.5", 842, 22, "₹70-₹180", "130", false, "MOCK-SWG-101", "30", "10", "10");
        Restaurant dosa = makeRest("Madras Dosa Corner", "Crispy ghee roasts, idli-vada combos & steaming degree filter coffee for morning lectures.", "South Indian,Beverages,Snacks", "/images/south-indian.jpg", "4.6", 610, 18, "₹50-₹140", "95", true, "MOCK-SWG-102", "25", "8", "7");
        Restaurant biryani = makeRest("Nizam Spice Biryani", "Slow-cooked dum biryani, kebabs & creamy raita combos priced right for hostel squad nights.", "Biryani,North Indian", "/images/biryani.jpg", "4.4", 975, 28, "₹110-₹220", "160", false, "MOCK-SWG-103", "30", "10", "10");
        Restaurant pizza = makeRest("Slice & Melt Pizzeria", "Wood-fired cheesy pizzas, garlic breadsticks & iced shakes for late-night study jams.", "Pizza,Snacks,Beverages", "/images/veg-pizza.jpg", "4.3", 430, 25, "₹90-₹210", "145", true, "MOCK-SWG-104", "28", "10", "8");
        Restaurant wok = makeRest("Wok Express Canteen", "High-flame fried rice, schezwan noodles & steamed momos delivered fast to Main Gate.", "Snacks,Biryani,North Indian", "/images/fried-rice.jpg", "4.2", 520, 20, "₹80-₹170", "125", false, "MOCK-SWG-105", "25", "8", "7");
        Restaurant cafe = makeRest("Chai & Chill Cafe", "Cold coffee, masala chai flasks, grilled sandwiches & puff pastries for project sprints.", "Beverages,Snacks,Burgers", "/images/beverages.jpg", "4.7", 730, 15, "₹40-₹120", "80", true, "MOCK-SWG-106", "20", "5", "5");

        // 5. Menu Items
        MenuItem burger = makeItem(hub, "Chicken Burger", "Crispy spiced chicken patty with cheddar cheese, lettuce & house peri-peri mayo.", "Burgers", "120", false, "/images/chicken-burger.jpg", true, "bestseller,filling,spicy");
        MenuItem vegPizza = makeItem(hub, "Veg Pizza", "7-inch cheesy crust topped with sweet corn, capsicum, red onions & olives.", "Pizza", "150", true, "/images/veg-pizza.jpg", true, "bestseller,shareable,cheesy");
        MenuItem friedRice = makeItem(hub, "Chicken Fried Rice", "Wok-tossed basmati rice with tender chicken, crunchy veggies & soy-garlic glaze.", "Snacks", "140", false, "/images/fried-rice.jpg", true, "filling,combo,spicy");
        MenuItem paneerRoll = makeItem(hub, "Paneer Roll", "Smoky tandoori paneer wrapped in flaky paratha with mint chutney & onions.", "North Indian", "100", true, "/images/paneer-roll.jpg", true, "quick,budget,protein");
        MenuItem fries = makeItem(hub, "French Fries", "Golden salted crinkle fries tossed with mild masala dust and ketchup dip.", "Snacks", "70", true, "/images/paneer-roll.jpg", true, "side,budget,crunchy");
        makeItem(hub, "Classic Cold Coffee", "Chilled espresso-blended creamy milk topped with chocolate drizzle.", "Beverages", "65", true, "/images/beverages.jpg", false, "drink,chilled,budget");
        makeItem(hub, "Paneer Butter Masala Bowl", "Rich tomato-butter gravy with soft paneer served over jeera rice.", "North Indian", "145", true, "/images/hero-feast.jpg", true, "meal,comfort");
        makeItem(hub, "Chicken Dum Biryani Mini", "Single-serve fragrant biryani with tender chicken piece & cooling raita.", "Biryani", "135", false, "/images/biryani.jpg", true, "bestseller,filling");

        MenuItem masalaDosa = makeItem(dosa, "Masala Dosa", "Golden crisp dosa filled with spiced potato masala, sambar & 3 chutneys.", "South Indian", "75", true, "/images/south-indian.jpg", true, "breakfast,budget,classic");
        makeItem(dosa, "Ghee Roast Dosa", "Paper-thin crisp dosa brushed with pure desi ghee, served hot.", "South Indian", "95", true, "/images/south-indian.jpg", true, "classic,crispy");
        makeItem(dosa, "Idli Vada Combo", "2 fluffy idlis + 1 crispy medu vada with piping hot sambar.", "South Indian", "60", true, "/images/south-indian.jpg", true, "light,budget,quick");
        MenuItem filterCoffee = makeItem(dosa, "Filter Coffee", "Authentic South Indian degree filter coffee with frothy milk.", "Beverages", "35", true, "/images/beverages.jpg", true, "drink,hot,budget");
        makeItem(dosa, "Chicken Kothu Parotta", "Shredded parotta tossed with spiced chicken, egg & salna on a hot tawa.", "South Indian", "130", false, "/images/south-indian.jpg", true, "filling,spicy,bestseller");
        makeItem(dosa, "Egg Dosa", "Crispy dosa layered with spiced beaten egg, pepper & coriander.", "South Indian", "85", false, "/images/south-indian.jpg", false, "protein,budget");

        MenuItem hydBiryani = makeItem(biryani, "Hyderabadi Chicken Biryani", "Layered saffron basmati rice with marinated chicken, mint & fried onions.", "Biryani", "165", false, "/images/biryani.jpg", true, "bestseller,spicy,filling");
        makeItem(biryani, "Egg Biryani", "Fragrant spiced biryani served with 2 roasted masala eggs & salan.", "Biryani", "120", false, "/images/biryani.jpg", false, "budget,protein");
        MenuItem paneerBiryani = makeItem(biryani, "Paneer Tikka Biryani", "Char-grilled paneer cubes layered inside aromatic masala biryani rice.", "Biryani", "145", true, "/images/biryani.jpg", true, "filling,aromatic");
        makeItem(biryani, "Veg Dum Biryani", "Assorted farm vegetables slow-cooked with whole spices & saffron rice.", "Biryani", "115", true, "/images/biryani.jpg", false, "budget,comfort");
        makeItem(biryani, "Mango Lassi", "Thick yogurt smoothie blended with sweet Alphonso mango pulp.", "Beverages", "55", true, "/images/beverages.jpg", false, "drink,cooling,sweet");

        makeItem(pizza, "Margherita Classic Pizza", "Fresh tomato sauce, mozzarella pull, and sweet basil leaves.", "Pizza", "130", true, "/images/veg-pizza.jpg", true, "classic,budget,cheesy");
        makeItem(pizza, "Farmhouse Loaded Pizza", "Loaded with mushrooms, olives, bell peppers & jalapenos.", "Pizza", "175", true, "/images/veg-pizza.jpg", true, "shareable,cheesy");
        makeItem(pizza, "Cheesy Garlic Bread", "4 toasted slices brushed with garlic butter & melted mozzarella.", "Snacks", "85", true, "/images/veg-pizza.jpg", false, "side,shareable");
        makeItem(pizza, "Peri-Peri Chicken Pizza", "Spicy peri-peri chicken chunks with onions and double cheese.", "Pizza", "195", false, "/images/veg-pizza.jpg", true, "spicy,bestseller");

        makeItem(wok, "Schezwan Chicken Noodles", "Fiery wok-tossed noodles with shredded chicken and crisp cabbage.", "Snacks", "130", false, "/images/fried-rice.jpg", true, "spicy,filling");
        makeItem(wok, "Veg Fried Rice", "Light soy-tossed rice with carrots, beans, spring onion & pepper.", "Snacks", "100", true, "/images/fried-rice.jpg", true, "budget,quick");
        makeItem(wok, "Steamed Veg Momos (6 pcs)", "Soft dumplings stuffed with spiced veggies & fiery red chutney.", "Snacks", "75", true, "/images/fried-rice.jpg", true, "budget,snack");
        makeItem(wok, "Butter Chicken Rice Bowl", "Creamy tomato chicken curry paired with steaming basmati rice.", "North Indian", "155", false, "/images/hero-feast.jpg", true, "comfort,filling");

        makeItem(cafe, "Masala Chai (2 Cups)", "Strong cardamom-ginger tea brewed the campus way.", "Beverages", "40", true, "/images/beverages.jpg", true, "hot,budget,group");
        makeItem(cafe, "Crispy Veg Burger", "Aloo-herb patty with mint mayo, onion rings & sesame bun.", "Burgers", "85", true, "/images/chicken-burger.jpg", true, "budget,snack");
        makeItem(cafe, "Double Cheese Chicken Burger", "Loaded double-patty chicken burger for post-lab cravings.", "Burgers", "145", false, "/images/chicken-burger.jpg", true, "protein,filling");
        makeItem(cafe, "Mint Lime Cooler", "Refreshing fizzy lime drink with crushed mint leaves.", "Beverages", "45", true, "/images/beverages.jpg", false, "chilled,refreshing");
        makeItem(cafe, "Paneer Tikka Sandwich", "Grilled club sandwich packed with spiced paneer & melted cheese.", "Snacks", "95", true, "/images/paneer-roll.jpg", true, "quick,protein");

        // 6. Seed Hackathon Demo Scenario: Active "CSE Lunch Squad" group (Invite code: CB-CSE580)
        GroupOrder cseSquad = new GroupOrder();
        cseSquad.setGroupName("CSE Lunch Squad");
        cseSquad.setInviteCode("CB-CSE580");
        cseSquad.setHostStudent(nithi);
        cseSquad.setCollege(abc);
        cseSquad.setRestaurant(hub);
        cseSquad.setDeliveryLocation("Main College Gate");
        cseSquad.setMaxMembers(10);
        cseSquad.setMinOrderValue(BigDecimal.valueOf(500));
        cseSquad.setAppliedCouponCode("LUNCH50");
        cseSquad.setDeadlineAt(Instant.now().plus(15, ChronoUnit.MINUTES));
        cseSquad.setStatus(Enums.GroupStatus.ORDERING_IN_PROGRESS);
        groupRepo.save(cseSquad);

        memberRepo.saveAll(List.of(
                new GroupMember(cseSquad, nithi),
                new GroupMember(cseSquad, aarav),
                new GroupMember(cseSquad, karthik),
                new GroupMember(cseSquad, priya),
                new GroupMember(cseSquad, rohan)
        ));

        cartRepo.saveAll(List.of(
                makeCart(cseSquad, nithi, burger, 1, "Extra peri-peri mayo"),
                makeCart(cseSquad, aarav, vegPizza, 1, "Add oregano packets"),
                makeCart(cseSquad, karthik, friedRice, 1, "Medium spicy"),
                makeCart(cseSquad, priya, paneerRoll, 1, "Less onion"),
                makeCart(cseSquad, rohan, fries, 1, "Extra masala dust")
        ));

        // 7. Seed 2 historical completed group orders so My Orders, Rewards & Admin Analytics feel alive immediately
        seedPastOrder(abc, biryani, "Hostel Block A", "Hostel Biryani Night", "CB-BIRY01",
                List.of(nithi, aarav, karthik, priya),
                List.of(hydBiryani, paneerBiryani, hydBiryani, paneerBiryani),
                BigDecimal.valueOf(50), "TIER50", Enums.TrackingStage.DELIVERED, 2);

        seedPastOrder(abc, dosa, "Library Lawn", "Morning Dosa Sprint", "CB-DOSA02",
                List.of(nithi, priya, rohan),
                List.of(masalaDosa, filterCoffee, masalaDosa),
                BigDecimal.ZERO, null, Enums.TrackingStage.ON_THE_WAY, 0);

        // 8. Seed initial reward ledger for Nithi
        rewardRepo.saveAll(List.of(
                new Reward(nithi, "FIRST_GROUP_ORDER", "First Group Order", "Achievement unlocked: Placed your first group order!", 50, Enums.RewardType.ACHIEVEMENT),
                new Reward(nithi, "INVITE_3_FRIENDS", "Invite 3 Friends", "Achievement unlocked: Ordered in a squad with 3+ friends!", 30, Enums.RewardType.REFERRAL),
                new Reward(nithi, "PAST_BONUS_1", "Hostel Biryani Night Bonus", "Simulated group order completion points.", 100, Enums.RewardType.ORDER_BONUS)
        ));
    }

    private void seedPastOrder(
            College college, Restaurant rest, String location, String groupName, String inviteCode,
            List<Student> members, List<MenuItem> items, BigDecimal discount, String couponCode,
            Enums.TrackingStage stage, int daysAgo
    ) {
        GroupOrder g = new GroupOrder();
        g.setGroupName(groupName);
        g.setInviteCode(inviteCode);
        g.setHostStudent(members.get(0));
        g.setCollege(college);
        g.setRestaurant(rest);
        g.setDeliveryLocation(location);
        g.setMaxMembers(8);
        g.setMinOrderValue(BigDecimal.valueOf(300));
        g.setAppliedCouponCode(couponCode);
        g.setDeadlineAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        g.setStatus(stage == Enums.TrackingStage.DELIVERED ? Enums.GroupStatus.DELIVERED : Enums.GroupStatus.ORDER_PLACED);
        groupRepo.save(g);

        BigDecimal subtotal = BigDecimal.ZERO;
        long[] weights = new long[members.size()];
        for (int i = 0; i < members.size(); i++) {
            GroupMember gm = new GroupMember(g, members.get(i));
            gm.setPaymentConfirmed(true);
            gm.setPaymentMethod("UPI_DEMO");
            gm.setPaidAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
            memberRepo.save(gm);
            BigDecimal price = items.get(i).getPrice();
            subtotal = subtotal.add(price);
            weights[i] = BillSplitService.toPaise(price);
        }

        BigDecimal charges = rest.getDeliveryFee().add(rest.getPlatformFee()).add(rest.getTaxFlat());
        BigDecimal finalTotal = subtotal.add(charges).subtract(discount);

        Order o = new Order();
        o.setOrderNumber("CB-" + (700000 + inviteCode.hashCode() % 90000));
        o.setGroupOrder(g);
        o.setRestaurant(rest);
        o.setCollege(college);
        o.setDeliveryLocation(location);
        o.setSubtotal(subtotal);
        o.setDeliveryFee(rest.getDeliveryFee());
        o.setPlatformFee(rest.getPlatformFee());
        o.setTaxes(rest.getTaxFlat());
        o.setDiscountAmount(discount);
        o.setAppliedCouponCode(couponCode);
        o.setFinalTotal(finalTotal);
        o.setTrackingStage(stage);
        o.setTrackingUpdatedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        o.setCreatedAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
        o.setSimulated(true);
        orderRepo.save(o);

        long[] cShares = BillSplitService.allocateLargestRemainder(BillSplitService.toPaise(charges), weights);
        long[] dShares = BillSplitService.allocateLargestRemainder(BillSplitService.toPaise(discount), weights);

        for (int i = 0; i < members.size(); i++) {
            MenuItem mi = items.get(i);
            BigDecimal sc = BillSplitService.fromPaise(cShares[i]);
            BigDecimal sd = BillSplitService.fromPaise(dShares[i]);
            BigDecimal fp = mi.getPrice().add(sc).subtract(sd);

            OrderItem oi = new OrderItem();
            oi.setOrder(o);
            oi.setStudent(members.get(i));
            oi.setMenuItem(mi);
            oi.setItemNameSnapshot(mi.getName());
            oi.setQuantity(1);
            oi.setUnitPrice(mi.getPrice());
            oi.setLineTotal(mi.getPrice());
            oi.setShareOfCharges(sc);
            oi.setShareOfDiscount(sd);
            oi.setFinalPayable(fp);
            orderItemRepo.save(oi);

            Payment p = new Payment();
            p.setOrder(o);
            p.setGroupOrder(g);
            p.setStudent(members.get(i));
            p.setFoodSubtotal(mi.getPrice());
            p.setSharedCharges(sc);
            p.setDiscountShare(sd);
            p.setFinalAmount(fp);
            p.setStatus(Enums.PaymentStatus.SIMULATED_PAID);
            p.setMethod("UPI_DEMO");
            p.setReferenceId("SIM-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
            p.setPaidAt(Instant.now().minus(daysAgo, ChronoUnit.DAYS));
            paymentRepo.save(p);
        }
    }

    private Coupon makeCoupon(String code, String title, String desc, String minVal, String disc, int minMembers, boolean auto) {
        Coupon c = new Coupon();
        c.setCode(code);
        c.setTitle(title);
        c.setDescription(desc);
        c.setMinOrderValue(new BigDecimal(minVal));
        c.setDiscountAmount(new BigDecimal(disc));
        c.setMinMembers(minMembers);
        c.setAutoTier(auto);
        c.setDemoOffer(true);
        c.setActive(true);
        return c;
    }

    private Student makeStudent(String name, String email, String hash, College college, String dept, String year,
                                Enums.Role role, int pts, String saved, String ref, String color) {
        Student s = new Student();
        s.setName(name);
        s.setEmail(email);
        s.setPasswordHash(hash);
        s.setCollege(college);
        s.setDepartment(dept);
        s.setYearOfStudy(year);
        s.setRole(role);
        s.setRewardPoints(pts);
        s.setTotalMoneySaved(new BigDecimal(saved));
        s.setReferralCode(ref);
        s.setDemoAccount(true);
        s.setAvatarColor(color);
        return studentRepo.save(s);
    }

    private Restaurant makeRest(String name, String desc, String cuisines, String img, String rating, int reviews,
                                int timeMins, String priceRange, String avgCost, boolean pureVeg, String extRef,
                                String delivery, String platform, String tax) {
        Restaurant r = new Restaurant();
        r.setName(name);
        r.setDescription(desc);
        r.setCuisineTags(cuisines);
        r.setImageUrl(img);
        r.setRating(new BigDecimal(rating));
        r.setReviewCount(reviews);
        r.setDeliveryTimeMins(timeMins);
        r.setPriceRange(priceRange);
        r.setAvgCostForOne(new BigDecimal(avgCost));
        r.setPureVeg(pureVeg);
        r.setDemoSourceLabel("DEMO_CATALOG");
        r.setExternalRefId(extRef);
        r.setDeliveryFee(new BigDecimal(delivery));
        r.setPlatformFee(new BigDecimal(platform));
        r.setTaxFlat(new BigDecimal(tax));
        return restaurantRepo.save(r);
    }

    private MenuItem makeItem(Restaurant rest, String name, String desc, String cat, String price, boolean veg,
                              String img, boolean popular, String tags) {
        MenuItem m = new MenuItem();
        m.setRestaurant(rest);
        m.setName(name);
        m.setDescription(desc);
        m.setCategory(cat);
        m.setPrice(new BigDecimal(price));
        m.setVeg(veg);
        m.setImageUrl(img);
        m.setPopular(popular);
        m.setTags(tags);
        return menuRepo.save(m);
    }

    private CartItem makeCart(GroupOrder g, Student s, MenuItem m, int qty, String note) {
        CartItem c = new CartItem();
        c.setGroupOrder(g);
        c.setStudent(s);
        c.setMenuItem(m);
        c.setQuantity(qty);
        c.setUnitPrice(m.getPrice());
        c.setNote(note);
        return c;
    }
}
