package com.mduc.delivery.shipment;

import java.util.Optional;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@ConditionalOnProperty(name = "webmduc247.integration-mode", havingValue = "mock")
class MockMarketplace {
    private final JdbcClient jdbc;
    private final OrderEventService orderEvents;

    MockMarketplace(JdbcClient jdbc, OrderEventService orderEvents) {
        this.jdbc = jdbc;
        this.orderEvents = orderEvents;
    }

    @Transactional
    public void receiveOrderEvent(OrderEvent event, ShipmentDeliveryInfo delivery) {
        if (!orderEvents.receive(event, delivery)) {
            return;
        }
        int applied = jdbc.sql("""
                INSERT INTO mock_marketplace_order (shop_order_id, order_version, status)
                VALUES (:orderId, :version, :status)
                ON CONFLICT (shop_order_id) DO UPDATE SET order_version = EXCLUDED.order_version,
                    status = EXCLUDED.status
                WHERE mock_marketplace_order.status IN ('PREPARING', 'READY_TO_SHIP')
                """)
                .param("orderId", event.shopOrderId())
                .param("version", event.version())
                .param("status", event.status().name())
                .update();
        if (applied == 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Marketplace has already accepted the shipment");
        }
    }

    // The marketplace keeps its result even if the sender loses the response or rolls back.
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Optional<String> acceptDeliveryEvent(DeliveryEvent event, String payload) {
        Optional<MarketplaceOrder> existing = jdbc.sql("""
                SELECT order_version, status, shipment_ref FROM mock_marketplace_order
                WHERE shop_order_id = :orderId FOR UPDATE
                """)
                .param("orderId", event.shopOrderId())
                .query((row, index) -> new MarketplaceOrder(row.getLong("order_version"), row.getString("status"),
                        row.getString("shipment_ref")))
                .optional();
        if (existing.isEmpty()) {
            return Optional.of("Marketplace order not found");
        }
        MarketplaceOrder order = existing.orElseThrow();
        Optional<Boolean> samePayload = jdbc.sql("""
                SELECT payload = CAST(:payload AS jsonb) FROM mock_delivery_receipt WHERE event_id = :eventId
                """)
                .param("eventId", event.eventId())
                .param("payload", payload)
                .query(Boolean.class)
                .optional();
        if (samePayload.isPresent()) {
            return samePayload.orElseThrow() ? Optional.empty() : Optional.of("Event ID already used for another payload");
        }

        String nextStatus;
        if (DeliveryEvent.ACCEPTED.equals(event.eventType())) {
            if (!"READY_TO_SHIP".equals(order.status()) || event.readyOrderVersion() == null
                    || event.readyOrderVersion() != order.version()) {
                return Optional.of("Marketplace readiness has changed. Reconcile the physical handover.");
            }
            nextStatus = "SHIPPING";
        } else {
            if (!"SHIPPING".equals(order.status()) || !event.shipmentRef().equals(order.shipmentRef())) {
                return Optional.of("Marketplace order is not shipping under this shipment reference");
            }
            nextStatus = "DELIVERED";
        }

        jdbc.sql("""
                UPDATE mock_marketplace_order SET status = :status, shipment_ref = :shipmentRef
                WHERE shop_order_id = :orderId
                """)
                .param("status", nextStatus)
                .param("shipmentRef", event.shipmentRef())
                .param("orderId", event.shopOrderId())
                .update();
        jdbc.sql("""
                INSERT INTO mock_delivery_receipt (event_id, shop_order_id, payload)
                VALUES (:eventId, :orderId, CAST(:payload AS jsonb))
                """)
                .param("eventId", event.eventId())
                .param("orderId", event.shopOrderId())
                .param("payload", payload)
                .update();
        return Optional.empty();
    }

    private record MarketplaceOrder(long version, String status, String shipmentRef) {}
}
