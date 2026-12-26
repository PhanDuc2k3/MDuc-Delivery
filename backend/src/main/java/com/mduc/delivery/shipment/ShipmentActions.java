package com.mduc.delivery.shipment;

import com.mduc.delivery.shipment.ShipmentQueries.ShipmentView;
import java.time.OffsetDateTime;
import java.util.Objects;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.core.OAuth2AuthenticatedPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
class ShipmentActions {
    private final ShipmentQueries shipments;
    private final JdbcClient jdbc;

    ShipmentActions(ShipmentQueries shipments, JdbcClient jdbc) {
        this.shipments = shipments;
        this.jdbc = jdbc;
    }

    @Transactional
    public void pickup(long id, OAuth2AuthenticatedPrincipal staff, long readyOrderVersion) {
        ShipmentView shipment = shipments.find(id, staff.getAttribute("areaCode"), true);
        String method = shipment.handoverMethod();
        String role = staff.getAttribute("role");
        boolean canPickUp = switch (role) {
            case "COURIER" -> method == null || "SHOP_PICKUP".equals(method);
            case "DROP_CENTER_STAFF" -> method == null || "DROP_CENTER".equals(method);
            default -> false;
        };
        if (!canPickUp) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Staff role cannot confirm this handover");
        }
        if (!Objects.equals(shipment.readyOrderVersion(), readyOrderVersion)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Shipment readiness has changed");
        }
        if (shipment.status() == ShipmentStatus.IN_TRANSIT || shipment.status() == ShipmentStatus.DELIVERED) {
            return;
        }
        requireStatus(shipment, ShipmentStatus.WAITING_PICKUP);
        if (shipment.needsMoreInformation()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Shipment is missing required handover information");
        }
        record(shipment, staff.getAttribute("staffId"), Action.PICKED_UP, null);
    }

    @Transactional
    public void deliver(long id, OAuth2AuthenticatedPrincipal staff) {
        ShipmentView shipment = findForCourier(id, staff);
        if (shipment.status() == ShipmentStatus.DELIVERED) {
            return;
        }
        requireStatus(shipment, ShipmentStatus.IN_TRANSIT);
        record(shipment, staff.getAttribute("staffId"), Action.DELIVERED, null);
    }

    @Transactional
    public void recordDeliveryFailure(long id, OAuth2AuthenticatedPrincipal staff, String reason) {
        ShipmentView shipment = findForCourier(id, staff);
        requireStatus(shipment, ShipmentStatus.IN_TRANSIT);
        record(shipment, staff.getAttribute("staffId"), Action.DELIVERY_FAILED, reason);
    }

    private ShipmentView findForCourier(long id, OAuth2AuthenticatedPrincipal staff) {
        ShipmentView shipment = shipments.find(id, staff.getAttribute("areaCode"), true);
        if (!"COURIER".equals(staff.getAttribute("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only couriers can confirm delivery attempts");
        }
        return shipment;
    }

    private static void requireStatus(ShipmentView shipment, ShipmentStatus required) {
        if (shipment.status() != required) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Shipment must be " + required);
        }
    }

    private void record(ShipmentView shipment, long staffId, Action action, String reason) {
        OffsetDateTime occurredAt = jdbc.sql("""
                UPDATE shipment SET status = :status, updated_at = statement_timestamp(),
                    picked_up_at = CASE WHEN :action = 'PICKED_UP' THEN statement_timestamp() ELSE picked_up_at END,
                    delivered_at = CASE WHEN :action = 'DELIVERED' THEN statement_timestamp() ELSE delivered_at END
                WHERE id = :id RETURNING updated_at
                """)
                .param("id", shipment.id())
                .param("status", action.result.name())
                .param("action", action.name())
                .query((row, index) -> row.getObject("updated_at", OffsetDateTime.class))
                .single();

        jdbc.sql("""
                INSERT INTO shipment_history
                    (shipment_id, action, previous_status, resulting_status, source, staff_account_id, occurred_at, reason)
                VALUES (:id, :action, :previous, :result, 'STAFF', :staffId, :occurredAt, :reason)
                """)
                .param("id", shipment.id())
                .param("action", action.name())
                .param("previous", shipment.status().name())
                .param("result", action.result.name())
                .param("staffId", staffId)
                .param("occurredAt", occurredAt)
                .param("reason", reason)
                .update();

        if (action.eventType != null) {
            Long readyOrderVersion = action == Action.PICKED_UP ? shipment.readyOrderVersion() : null;
            jdbc.sql("""
                    INSERT INTO delivery_outbox (shipment_id, event_id, event_type, payload, created_at, next_attempt_at)
                    VALUES (:id, :eventId, :eventType, jsonb_strip_nulls(jsonb_build_object(
                        'eventId', CAST(:eventId AS uuid), 'eventType', CAST(:eventType AS text),
                        'shopOrderId', CAST(:shopOrderId AS text), 'shipmentRef', CAST(:shipmentRef AS text),
                        'readyOrderVersion', CAST(:readyOrderVersion AS bigint))), :occurredAt, :occurredAt)
                    """)
                    .param("id", shipment.id())
                    .param("eventId", UUID.randomUUID())
                    .param("eventType", action.eventType)
                    .param("shopOrderId", shipment.shopOrderId())
                    .param("shipmentRef", shipment.shipmentRef())
                    .param("readyOrderVersion", readyOrderVersion)
                    .param("occurredAt", occurredAt)
                    .update();
        }
    }

    private enum Action {
        PICKED_UP(ShipmentStatus.IN_TRANSIT, DeliveryEvent.ACCEPTED),
        DELIVERED(ShipmentStatus.DELIVERED, DeliveryEvent.DELIVERED),
        DELIVERY_FAILED(ShipmentStatus.IN_TRANSIT, null);

        private final ShipmentStatus result;
        private final String eventType;

        Action(ShipmentStatus result, String eventType) {
            this.result = result;
            this.eventType = eventType;
        }
    }
}
