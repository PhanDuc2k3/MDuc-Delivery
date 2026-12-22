package com.mducdelivery.shipment;

import java.util.List;
import java.util.UUID;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.OAuth2AuthenticatedPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ShipmentController {
    private final JdbcClient jdbc;

    ShipmentController(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping("/shipments")
    ResponseEntity<List<ShipmentSummary>> list(@AuthenticationPrincipal OAuth2AuthenticatedPrincipal principal) {
        String serviceArea = principal.getAttribute("serviceArea");
        var shipments = jdbc.sql("""
                SELECT id, tracking_code, shop_name, handover_method, status, pickup_address, delivery_address
                FROM shipment WHERE service_area = :serviceArea AND status <> 'PREPARATION_RESUMED'
                ORDER BY created_at DESC, id DESC
                """).param("serviceArea", serviceArea).query((row, index) -> new ShipmentSummary(
                row.getObject("id", UUID.class), row.getString("tracking_code"), row.getString("shop_name"),
                row.getString("handover_method"), row.getString("status"),
                row.getString("pickup_address"), row.getString("delivery_address"))).list();
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(shipments);
    }

    record ShipmentSummary(UUID id, String trackingCode, String shopName, String handoverMethod,
                           String status, String pickupAddress, String deliveryAddress) {
    }
}
