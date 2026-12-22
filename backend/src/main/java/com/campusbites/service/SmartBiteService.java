package com.campusbites.service;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.MenuItem;
import com.campusbites.repository.MenuItemRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

/**
 * Proxies recommendation requests to the Python FastAPI SmartBite AI service.
 * If the FastAPI microservice is not running, transparently executes an
 * equivalent deterministic rule-based scorer in Java and labels the engine clearly.
 */
@Service
public class SmartBiteService {
    private final MenuItemRepository menuItemRepository;
    private final RestClient restClient;
    private final String aiServiceUrl;

    public SmartBiteService(
            MenuItemRepository menuItemRepository,
            @Value("${campusbites.ai-service.url:http://localhost:8000}") String aiServiceUrl
    ) {
        this.menuItemRepository = menuItemRepository;
        this.aiServiceUrl = aiServiceUrl;
        this.restClient = RestClient.builder().baseUrl(aiServiceUrl).build();
    }

    public Map<String, Object> recommend(AiRecommendationRequest req) {
        List<MenuItem> allItems = menuItemRepository.findByAvailableTrue();
        List<Map<String, Object>> menuPayload = allItems.stream().map(m -> {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("id", m.getId());
            map.put("restaurantId", m.getRestaurant().getId());
            map.put("restaurantName", m.getRestaurant().getName());
            map.put("name", m.getName());
            map.put("description", m.getDescription());
            map.put("category", m.getCategory());
            map.put("price", m.getPrice().doubleValue());
            map.put("isVeg", m.isVeg());
            map.put("isPopular", m.isPopular());
            map.put("rating", m.getRestaurant().getRating().doubleValue());
            map.put("deliveryTimeMins", m.getRestaurant().getDeliveryTimeMins());
            map.put("imageUrl", m.getImageUrl());
            map.put("tags", m.getTags());
            return map;
        }).toList();

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("budget", req.budget().doubleValue());
        payload.put("dietPreference", req.dietPreference() == null ? "ANY" : req.dietPreference());
        payload.put("cuisine", req.cuisine() == null ? "ALL" : req.cuisine());
        payload.put("mealStyle", req.mealStyle() == null ? "BALANCED" : req.mealStyle());
        payload.put("menuItems", menuPayload);

        // 1. Try Python FastAPI SmartBite microservice
        try {
            Map<String, Object> response = restClient.post()
                    .uri("/api/ai/recommendations")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            if (response != null && response.containsKey("topItems")) {
                response.put("source", "fastapi-microservice (" + aiServiceUrl + ")");
                return response;
            }
        } catch (Exception ignored) {
            // Fall through cleanly to local Java deterministic engine
        }

        // 2. Deterministic rule-based fallback
        return runLocalRuleEngine(req, allItems);
    }

    private Map<String, Object> runLocalRuleEngine(AiRecommendationRequest req, List<MenuItem> allItems) {
        double budget = req.budget().doubleValue();
        String diet = req.dietPreference() == null ? "ANY" : req.dietPreference().trim().toUpperCase();
        String cuisine = req.cuisine() == null ? "ALL" : req.cuisine().trim().toUpperCase();

        List<MenuItem> eligible = allItems.stream()
                .filter(m -> m.getPrice().doubleValue() <= budget)
                .filter(m -> switch (diet) {
                    case "VEG" -> m.isVeg();
                    case "NON_VEG" -> !m.isVeg();
                    default -> true;
                })
                .toList();

        List<Map<String, Object>> scored = new ArrayList<>();
        for (MenuItem m : eligible) {
            double price = m.getPrice().doubleValue();
            double ratio = price / budget;
            int score = 50;
            List<String> reasons = new ArrayList<>();
            if (ratio >= 0.65 && ratio <= 0.98) {
                score += 22;
                reasons.add("Optimal budget fit (" + Math.round(ratio * 100) + "% of ₹" + Math.round(budget) + ")");
            } else {
                score += 16;
                reasons.add("Leaves ₹" + Math.round(budget - price) + " spare for a side or drink");
            }
            if (!"ALL".equals(cuisine) && m.getCategory().toUpperCase().contains(cuisine)) {
                score += 20;
                reasons.add("Matches " + m.getCategory());
            }
            if (m.isPopular()) {
                score += 7;
                reasons.add("Campus bestseller");
            }
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", m.getId());
            item.put("name", m.getName());
            item.put("restaurantId", m.getRestaurant().getId());
            item.put("restaurantName", m.getRestaurant().getName());
            item.put("category", m.getCategory());
            item.put("price", price);
            item.put("isVeg", m.isVeg());
            item.put("rating", m.getRestaurant().getRating().doubleValue());
            item.put("deliveryTimeMins", m.getRestaurant().getDeliveryTimeMins());
            item.put("imageUrl", m.getImageUrl());
            item.put("matchScore", Math.min(99, score));
            item.put("reason", String.join(" · ", reasons));
            scored.add(item);
        }

        scored.sort((a, b) -> Integer.compare((Integer) b.get("matchScore"), (Integer) a.get("matchScore")));
        List<Map<String, Object>> topItems = scored.stream().limit(6).toList();

        // Build simple single-restaurant 2-item combos
        List<Map<String, Object>> combos = new ArrayList<>();
        Map<Long, List<MenuItem>> byRest = new LinkedHashMap<>();
        for (MenuItem m : allItems) {
            byRest.computeIfAbsent(m.getRestaurant().getId(), k -> new ArrayList<>()).add(m);
        }
        Set<String> seenTitles = new HashSet<>();
        for (List<MenuItem> rItems : byRest.values()) {
            for (MenuItem main : rItems) {
                if ("Beverages".equalsIgnoreCase(main.getCategory())) continue;
                if ("VEG".equals(diet) && !main.isVeg()) continue;
                if ("NON_VEG".equals(diet) && main.isVeg()) continue;
                if (!"ALL".equals(cuisine) && !main.getCategory().toUpperCase().contains(cuisine)) continue;
                for (MenuItem side : rItems) {
                    if (side.getId().equals(main.getId())) continue;
                    if (!List.of("Beverages", "Snacks").contains(side.getCategory())) continue;
                    double total = main.getPrice().doubleValue() + side.getPrice().doubleValue();
                    String title = main.getName() + " + " + side.getName();
                    if (total <= budget && seenTitles.add(title)) {
                        double rem = BigDecimal.valueOf(budget - total).setScale(2, RoundingMode.HALF_UP).doubleValue();
                        Map<String, Object> c = new LinkedHashMap<>();
                        c.put("title", title);
                        c.put("restaurantId", main.getRestaurant().getId());
                        c.put("restaurantName", main.getRestaurant().getName());
                        c.put("items", List.of(
                                Map.of("id", main.getId(), "name", main.getName(), "price", main.getPrice().doubleValue(), "isVeg", main.isVeg()),
                                Map.of("id", side.getId(), "name", side.getName(), "price", side.getPrice().doubleValue(), "isVeg", side.isVeg())
                        ));
                        c.put("totalCost", total);
                        c.put("remainingBudget", rem);
                        c.put("savingsTip", "Order in a group to save another ₹10–₹20 on shared delivery fees!");
                        c.put("reason", "Uses ₹" + Math.round(total) + " of your ₹" + Math.round(budget) + " budget with ₹" + Math.round(rem) + " left over.");
                        combos.add(c);
                    }
                }
            }
        }
        combos.sort(Comparator.comparingDouble(c -> (Double) c.get("remainingBudget")));
        List<Map<String, Object>> bestCombos = combos.stream().limit(4).toList();

        String summary = topItems.isEmpty()
                ? "No single dish matched under ₹" + Math.round(budget) + ". Try raising your budget slightly."
                : "Found " + eligible.size() + " matching picks within ₹" + Math.round(budget) + ". Top pick: "
                + topItems.get(0).get("name") + " from " + topItems.get(0).get("restaurantName") + " at ₹"
                + Math.round((Double) topItems.get(0).get("price")) + ".";

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("engine", "rule-based-smartbite-v1-fallback");
        result.put("source", "backend-java-rule-engine (FastAPI offline)");
        result.put("isLlmEnhanced", false);
        result.put("budget", budget);
        result.put("dietPreference", diet);
        result.put("cuisine", cuisine);
        result.put("summary", summary);
        result.put("topItems", topItems);
        result.put("bestCombos", bestCombos);
        result.put("disclaimer", "Deterministic rule-based recommendation over the CampusBites demo catalog. No external AI API call was faked.");
        return result;
    }
}
