package com.mduc.delivery.shipment;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
class OrderEventService {
    private final JdbcClient jdbc;

    OrderEventService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional
    public boolean receive(OrderEvent event, ShipmentDeliveryInfo delivery) {
        String expectedType = switch (event.status()) {
            case READY_TO_SHIP -> "OrderReadyForShipment.v1";
            case PREPARING -> "OrderPreparationResumed.v1";
        };
        if (!expectedType.equals(event.eventType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Event type and order status do not match");
        }

        // Lock by shop order even before its first shipment exists.
        jdbc.sql("SELECT pg_advisory_xact_lock(hashtextextended(:orderId, 0))")
                .param("orderId", event.shopOrderId())
                .query((row, index) -> true)
                .single();

        long previousVersion = jdbc.sql("""
                SELECT order_version FROM order_event_receipt WHERE shop_order_id = :orderId
                ORDER BY order_version DESC LIMIT 1
                """)
                .param("orderId", event.shopOrderId())
                .query(Long.class)
                .optional()
                .orElse(-1L);
        int recorded = jdbc.sql("""
                INSERT INTO order_event_receipt (event_id, shop_order_id, order_version)
                VALUES (:eventId, :orderId, :version)
                ON CONFLICT (event_id) DO NOTHING
                """)
                .param("eventId", event.eventId())
                .param("orderId", event.shopOrderId())
                .param("version", event.version())
                .update();

        if (recorded == 0 || event.version() <= previousVersion) {
            return false;
        }

        var existing = jdbc.sql("""
                SELECT id, status, last_order_version FROM shipment WHERE shop_order_id = :orderId FOR UPDATE
                """)
                .param("orderId", event.shopOrderId())
                .query((row, index) -> new ExistingShipment(row.getLong("id"),
                        ShipmentStatus.valueOf(row.getString("status")), row.getLong("last_order_version")))
                .optional();
        if (existing.isEmpty()) {
            if (event.status() == OrderEvent.Status.READY_TO_SHIP) {
                long id = saveReadyShipment(event, delivery);
                recordHistory(id, expectedType, null, ShipmentStatus.WAITING_PICKUP);
            }
            return true;
        }

        ExistingShipment shipment = existing.orElseThrow();
        if (event.version() <= shipment.orderVersion()) {
            return false;
        }

        if (shipment.status() == ShipmentStatus.IN_TRANSIT || shipment.status() == ShipmentStatus.DELIVERED) {
            jdbc.sql("UPDATE shipment SET last_order_version = :version WHERE id = :id")
                    .param("version", event.version())
                    .param("id", shipment.id())
                    .update();
            if (event.status() == OrderEvent.Status.PREPARING) {
                recordHistory(shipment.id(), "PREPARATION_CONFLICT", shipment.status(), shipment.status());
            }
            return true;
        }

        if (event.status() == OrderEvent.Status.READY_TO_SHIP) {
            saveReadyShipment(event, delivery);
            recordHistory(shipment.id(), expectedType, shipment.status(), ShipmentStatus.WAITING_PICKUP);
            return true;
        }

        jdbc.sql("""
                UPDATE shipment SET status = 'PREPARATION_RESUMED', last_order_version = :version,
                    ready_order_version = NULL, updated_at = statement_timestamp()
                WHERE id = :id
                """)
                .param("version", event.version())
                .param("id", shipment.id())
                .update();
        if (shipment.status() != ShipmentStatus.PREPARATION_RESUMED) {
            recordHistory(shipment.id(), expectedType, shipment.status(), ShipmentStatus.PREPARATION_RESUMED);
        }
        return true;
    }

    private long saveReadyShipment(OrderEvent event, ShipmentDeliveryInfo delivery) {
        return jdbc.sql("""
                INSERT INTO shipment (shop_order_id, group_id, store_id, shipment_ref, last_order_version,
                    ready_order_version, status, handover_method, area_code, pickup_address, pickup_contact_name,
                    pickup_contact_phone, delivery_address, delivery_contact_name, delivery_contact_phone)
                VALUES (:orderId, :groupId, :storeId, :shipmentRef, :version, :version, 'WAITING_PICKUP',
                    :handoverMethod, :areaCode, :pickupAddress, :pickupName, :pickupPhone,
                    :deliveryAddress, :deliveryName, :deliveryPhone)
                ON CONFLICT (shop_order_id) DO UPDATE SET
                    last_order_version = EXCLUDED.last_order_version,
                    ready_order_version = EXCLUDED.ready_order_version,
                    status = EXCLUDED.status, handover_method = EXCLUDED.handover_method,
                    area_code = EXCLUDED.area_code, pickup_address = EXCLUDED.pickup_address,
                    pickup_contact_name = EXCLUDED.pickup_contact_name, pickup_contact_phone = EXCLUDED.pickup_contact_phone,
                    delivery_address = EXCLUDED.delivery_address, delivery_contact_name = EXCLUDED.delivery_contact_name,
                    delivery_contact_phone = EXCLUDED.delivery_contact_phone, updated_at = statement_timestamp()
                RETURNING id
                """)
                .param("orderId", event.shopOrderId())
                .param("groupId", event.groupId())
                .param("storeId", event.storeId())
                .param("shipmentRef", "MD-" + UUID.randomUUID())
                .param("version", event.version())
                .param("handoverMethod", delivery.handoverMethod().name())
                .param("areaCode", delivery.areaCode())
                .param("pickupAddress", delivery.pickup().address())
                .param("pickupName", delivery.pickup().contactName())
                .param("pickupPhone", delivery.pickup().contactPhone())
                .param("deliveryAddress", delivery.delivery().address())
                .param("deliveryName", delivery.delivery().contactName())
                .param("deliveryPhone", delivery.delivery().contactPhone())
                .query(Long.class)
                .single();
    }

    private void recordHistory(long shipmentId, String action, ShipmentStatus previous, ShipmentStatus resulting) {
        jdbc.sql("""
                INSERT INTO shipment_history
                    (shipment_id, action, previous_status, resulting_status, source, occurred_at)
                VALUES (:id, :action, :previous, :resulting, 'WEBMDUC247', statement_timestamp())
                """)
                .param("id", shipmentId)
                .param("action", action)
                .param("previous", previous == null ? null : previous.name())
                .param("resulting", resulting.name())
                .update();
    }

    private record ExistingShipment(long id, ShipmentStatus status, long orderVersion) {}
}
