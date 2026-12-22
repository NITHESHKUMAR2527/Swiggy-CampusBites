package com.campusbites.integration;

import com.campusbites.entity.MenuItem;
import com.campusbites.entity.Restaurant;
import com.campusbites.repository.MenuItemRepository;
import com.campusbites.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Clearly labelled Mock/Demo adapter used when Swiggy MCP servers or
 * authorized API credentials are unavailable in the runtime environment.
 * NEVER fabricates MCP tool names or claims a real Swiggy order was placed.
 */
@Service
public class MockSwiggyIntegrationAdapter implements SwiggyIntegrationService {
    private final RestaurantRepository restaurantRepository;
    private final MenuItemRepository menuItemRepository;
    private final String mode;

    private volatile String lastOperation = "Initialized mock campus catalog adapter";
    private volatile Instant lastOperationAt = Instant.now();

    public MockSwiggyIntegrationAdapter(
            RestaurantRepository restaurantRepository,
            MenuItemRepository menuItemRepository,
            @Value("${campusbites.swiggy-mcp.mode:MOCK_DEMO}") String mode
    ) {
        this.restaurantRepository = restaurantRepository;
        this.menuItemRepository = menuItemRepository;
        this.mode = mode;
    }

    @Override
    public IntegrationStatus status() {
        return new IntegrationStatus(
                mode,
                false,
                "MockSwiggyIntegrationAdapter (Demo Mode)",
                "Swiggy MCP server is not connected in this environment. Running on clearly labelled demo catalog and simulated fulfillment.",
                List.of(
                        "demo.restaurant.discovery",
                        "demo.menu.discovery",
                        "demo.group.bill_split",
                        "demo.order.simulated_fulfillment"
                ),
                lastOperation,
                lastOperationAt,
                true
        );
    }

    @Override
    public List<Restaurant> discoverRestaurants(String query, String category, Boolean vegOnly) {
        List<Restaurant> all = restaurantRepository.findByActiveTrueOrderByRatingDesc();
        lastOperation = "Restaurant discovery (mock catalog, returned " + all.size() + " restaurants)";
        lastOperationAt = Instant.now();
        return all;
    }

    @Override
    public List<MenuItem> fetchMenu(Long restaurantId) {
        List<MenuItem> items = menuItemRepository.findByRestaurantIdAndAvailableTrue(restaurantId);
        lastOperation = "Menu discovery for restaurant #" + restaurantId + " (" + items.size() + " demo items)";
        lastOperationAt = Instant.now();
        return items;
    }

    @Override
    public SimulatedPlacementResult placeOrder(String orderNumber, String restaurantExternalRef, String deliveryLocation) {
        String ref = "MOCK-ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        lastOperation = "Simulated group order placement " + orderNumber + " -> " + ref;
        lastOperationAt = Instant.now();
        return new SimulatedPlacementResult(
                true,
                ref,
                "DEMO SIMULATION: Order recorded locally in CampusBites. No real Swiggy order was placed.",
                Map.of(
                        "adapter", "MockSwiggyIntegrationAdapter",
                        "restaurantRef", restaurantExternalRef == null ? "MOCK-LOCAL" : restaurantExternalRef,
                        "deliveryLocation", deliveryLocation
                )
        );
    }
}
