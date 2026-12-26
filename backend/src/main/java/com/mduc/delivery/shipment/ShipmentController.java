package com.mduc.delivery.shipment;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.OAuth2AuthenticatedPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/shipments")
class ShipmentController {
    private final ShipmentQueries shipments;
    private final ShipmentActions actions;

    ShipmentController(ShipmentQueries shipments, ShipmentActions actions) {
        this.shipments = shipments;
        this.actions = actions;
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

    @PostMapping("/{shipmentId}/pickup")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void pickup(@AuthenticationPrincipal OAuth2AuthenticatedPrincipal staff,
            @PathVariable @Positive long shipmentId, @RequestBody JsonNode body) {
        JsonNode version = body.path("readyOrderVersion");
        if (!version.isIntegralNumber() || !version.canConvertToLong() || version.longValue() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "readyOrderVersion must be a non-negative integer");
        }
        actions.pickup(shipmentId, staff, version.longValue());
    }

    @PostMapping("/{shipmentId}/deliver")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deliver(@AuthenticationPrincipal OAuth2AuthenticatedPrincipal staff,
            @PathVariable @Positive long shipmentId) {
        actions.deliver(shipmentId, staff);
    }

    @PostMapping("/{shipmentId}/delivery-failures")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deliveryFailure(@AuthenticationPrincipal OAuth2AuthenticatedPrincipal staff,
            @PathVariable @Positive long shipmentId, @RequestBody JsonNode body) {
        String reason = body.path("reason").textValue();
        if (reason == null || reason.isBlank() || reason.indexOf('\0') >= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A delivery failure reason is required");
        }
        actions.recordDeliveryFailure(shipmentId, staff, reason.strip());
    }
}
