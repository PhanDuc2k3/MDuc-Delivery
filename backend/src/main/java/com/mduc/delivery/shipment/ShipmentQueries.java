package com.mduc.delivery.shipment;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.mduc.delivery.shipment.ShipmentDeliveryInfo.ContactPoint;
import java.time.OffsetDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
class ShipmentQueries {
    private static final RowMapper<ShipmentView> SHIPMENT_VIEW = (row, index) -> new ShipmentView(
            row.getLong("id"), row.getString("shipment_ref"), row.getString("shop_order_id"),
            row.getString("group_id"), row.getString("store_id"), row.getString("area_code"),
            ShipmentStatus.valueOf(row.getString("status")), row.getString("handover_method"),
            row.getObject("ready_order_version", Long.class),
            new ContactPoint(row.getString("pickup_address"), row.getString("pickup_contact_name"),
                    row.getString("pickup_contact_phone")),
            new ContactPoint(row.getString("delivery_address"), row.getString("delivery_contact_name"),
                    row.getString("delivery_contact_phone")),
            row.getObject("updated_at", OffsetDateTime.class));

    private final JdbcClient jdbc;

    ShipmentQueries(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    ShipmentPage list(String areaCode, ShipmentStatus status, int page, int size) {
        List<ShipmentView> rows = jdbc.sql("""
                SELECT * FROM shipment
                WHERE area_code = :area AND status <> 'PREPARATION_RESUMED' AND status = COALESCE(:status, status)
                ORDER BY updated_at DESC, id DESC LIMIT :limit OFFSET :offset
                """)
                .param("area", areaCode)
                .param("status", status == null ? null : status.name())
                .param("limit", size + 1)
                .param("offset", (long) page * size)
                .query(SHIPMENT_VIEW)
                .list();

        boolean hasNext = rows.size() > size;
        var items = rows.stream().limit(size).map(shipment -> new ShipmentSummary(
                shipment.id(), shipment.shipmentRef(), shipment.shopOrderId(), shipment.status(),
                shipment.handoverMethod(), shipment.pickup().address(), shipment.delivery().address(),
                shipment.needsMoreInformation(), shipment.updatedAt())).toList();
        return new ShipmentPage(items, page, size, hasNext);
    }

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public ShipmentDetail detail(long id, String areaCode, boolean manager) {
        ShipmentView shipment = find(id, areaCode, false);

        List<HistoryEntry> history = jdbc.sql("""
                SELECT action, previous_status, resulting_status, source, staff_account_id, occurred_at, reason
                FROM shipment_history WHERE shipment_id = :id ORDER BY occurred_at, id
                """)
                .param("id", id)
                .query((row, index) -> new HistoryEntry(row.getString("action"), row.getString("previous_status"),
                        row.getString("resulting_status"), row.getString("source"),
                        row.getObject("staff_account_id", Long.class),
                        row.getObject("occurred_at", OffsetDateTime.class), row.getString("reason")))
                .list();
        List<OutboxStatus> outbox = jdbc.sql("""
                SELECT status, last_error FROM delivery_outbox WHERE shipment_id = :id ORDER BY id
                """)
                .param("id", id)
                .query((row, index) -> new OutboxStatus(row.getString("status"), row.getString("last_error")))
                .list();
        return new ShipmentDetail(shipment, shipment.needsMoreInformation(), history, syncStatus(outbox, manager));
    }

    ShipmentView find(long id, String areaCode, boolean lock) {
        String sql = "SELECT * FROM shipment WHERE id = :id";
        ShipmentView shipment = jdbc.sql(lock ? sql + " FOR UPDATE" : sql)
                .param("id", id)
                .query(SHIPMENT_VIEW)
                .optional()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Shipment not found"));
        if (!areaCode.equals(shipment.areaCode())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Shipment is outside the staff area");
        }
        return shipment;
    }

    private static SyncStatus syncStatus(List<OutboxStatus> outbox, boolean manager) {
        var failed = outbox.stream().filter(item -> "FAILED".equals(item.status())).findFirst();
        if (failed.isPresent()) {
            return new SyncStatus("FAILED", manager ? failed.orElseThrow().lastError() : null);
        }
        if (outbox.stream().anyMatch(item -> "PENDING".equals(item.status()))) {
            return new SyncStatus("PENDING", null);
        }
        return new SyncStatus(outbox.isEmpty() ? "NOT_REQUIRED" : "SYNCED", null);
    }

    record ShipmentView(long id, String shipmentRef, String shopOrderId, String groupId, String storeId,
                        String areaCode, ShipmentStatus status, String handoverMethod, Long readyOrderVersion,
                        ContactPoint pickup, ContactPoint delivery, OffsetDateTime updatedAt) {
        boolean needsMoreInformation() {
            return missing(handoverMethod) || missing(pickup.address()) || missing(pickup.contactPhone())
                    || missing(delivery.address()) || missing(delivery.contactName()) || missing(delivery.contactPhone());
        }

        private static boolean missing(String value) {
            return value == null || value.isBlank();
        }
    }

    record ShipmentSummary(long id, String shipmentRef, String shopOrderId, ShipmentStatus status,
                           String handoverMethod, String pickupAddress, String deliveryAddress,
                           boolean needsMoreInformation, OffsetDateTime updatedAt) {}

    record ShipmentPage(List<ShipmentSummary> items, int page, int size, boolean hasNext) {}

    record HistoryEntry(String action, String previousStatus, String resultingStatus, String source,
                        Long staffAccountId, OffsetDateTime occurredAt, String reason) {}

    record ShipmentDetail(ShipmentView shipment, boolean needsMoreInformation, List<HistoryEntry> history,
                          SyncStatus sync) {}

    record SyncStatus(String status, String lastError) {
        @JsonProperty("label")
        String label() {
            return switch (status) {
                case "PENDING" -> "Chờ đồng bộ";
                case "SYNCED" -> "Đã đồng bộ";
                case "FAILED" -> "Cần kiểm tra đồng bộ";
                default -> null;
            };
        }
    }

    private record OutboxStatus(String status, String lastError) {}
}
