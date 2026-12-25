package com.mduc.delivery.shipment;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.OAuth2AuthenticatedPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/shipments")
class ShipmentController {
    private final ShipmentQueries shipments;

    ShipmentController(ShipmentQueries shipments) {
        this.shipments = shipments;
    }

    @GetMapping
    ShipmentQueries.ShipmentPage list(@AuthenticationPrincipal OAuth2AuthenticatedPrincipal staff,
            @RequestParam(required = false) ShipmentStatus status,
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size) {
        return shipments.list(staff.getAttribute("areaCode"), status, page, size);
    }

    @GetMapping("/{shipmentId}")
    ShipmentQueries.ShipmentDetail detail(@AuthenticationPrincipal OAuth2AuthenticatedPrincipal staff,
            @PathVariable @Positive long shipmentId) {
        return shipments.detail(shipmentId, staff.getAttribute("areaCode"), "MANAGER".equals(staff.getAttribute("role")));
    }
}
