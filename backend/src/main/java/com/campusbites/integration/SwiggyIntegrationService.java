package com.campusbites.integration;

import com.campusbites.entity.MenuItem;
import com.campusbites.entity.Restaurant;

import java.time.Instant;
import java.util.List;
import java.util.Map;

/**
 * Modular integration port for Swiggy ecosystem capabilities.
 * Allows swapping the mock/demo adapter with a real Swiggy MCP adapter
 * once authorized credentials and MCP tools are configured.
 */
public interface SwiggyIntegrationService {
    IntegrationStatus status();
    List<Restaurant> discoverRestaurants(String query, String category, Boolean vegOnly);
    List<MenuItem> fetchMenu(Long restaurantId);
    SimulatedPlacementResult placeOrder(String orderNumber, String restaurantExternalRef, String deliveryLocation);

    record IntegrationStatus(
            String mode,
            boolean mcpConnected,
            String adapterName,
            String statusMessage,
            List<String> availableCapabilities,
            String lastOperation,
            Instant lastOperationAt,
            boolean simulatedOrdersOnly
    ) {}

    record SimulatedPlacementResult(
            boolean simulated,
            String externalTrackingRef,
            String message,
            Map<String, Object> metadata
    ) {}
}
