package com.campusbites.controller;

import com.campusbites.dto.Dtos.*;
import com.campusbites.entity.Restaurant;
import com.campusbites.exception.ApiException;
import com.campusbites.integration.SwiggyIntegrationService;
import com.campusbites.repository.RestaurantRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class RestaurantController {
    private final SwiggyIntegrationService swiggyIntegrationService;
    private final RestaurantRepository restaurantRepository;

    public RestaurantController(
            SwiggyIntegrationService swiggyIntegrationService,
            RestaurantRepository restaurantRepository
    ) {
        this.swiggyIntegrationService = swiggyIntegrationService;
        this.restaurantRepository = restaurantRepository;
    }

    @GetMapping("/restaurants")
    public List<RestaurantDto> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean vegOnly
    ) {
        return swiggyIntegrationService.discoverRestaurants(q, category, vegOnly).stream()
                .filter(r -> {
                    if (vegOnly != null && vegOnly && !r.isPureVeg()) return false;
                    if (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category)) {
                        boolean match = r.getCuisineList().stream()
                                .anyMatch(c -> c.equalsIgnoreCase(category.trim()));
                        if (!match) return false;
                    }
                    if (q != null && !q.isBlank()) {
                        String needle = q.trim().toLowerCase();
                        boolean inName = r.getName().toLowerCase().contains(needle);
                        boolean inCuisine = r.getCuisineTags().toLowerCase().contains(needle);
                        boolean inDesc = r.getDescription() != null && r.getDescription().toLowerCase().contains(needle);
                        return inName || inCuisine || inDesc;
                    }
                    return true;
                })
                .map(RestaurantDto::from)
                .toList();
    }

    @GetMapping("/restaurants/{id}")
    public RestaurantDto getById(@PathVariable Long id) {
        Restaurant r = restaurantRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Restaurant not found."));
        return RestaurantDto.from(r);
    }

    @GetMapping("/restaurants/{id}/menu")
    public List<MenuItemDto> menu(
            @PathVariable Long id,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean vegOnly,
            @RequestParam(required = false) String q
    ) {
        return swiggyIntegrationService.fetchMenu(id).stream()
                .filter(m -> vegOnly == null || !vegOnly || m.isVeg())
                .filter(m -> category == null || category.isBlank() || "ALL".equalsIgnoreCase(category)
                        || m.getCategory().equalsIgnoreCase(category.trim()))
                .filter(m -> {
                    if (q == null || q.isBlank()) return true;
                    String needle = q.trim().toLowerCase();
                    return m.getName().toLowerCase().contains(needle)
                            || (m.getDescription() != null && m.getDescription().toLowerCase().contains(needle));
                })
                .map(MenuItemDto::from)
                .toList();
    }

    @GetMapping("/integration/swiggy/status")
    public SwiggyIntegrationService.IntegrationStatus integrationStatus() {
        return swiggyIntegrationService.status();
    }
}
