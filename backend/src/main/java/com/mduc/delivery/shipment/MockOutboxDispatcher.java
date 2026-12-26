package com.mduc.delivery.shipment;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

@Component
@EnableScheduling
@ConditionalOnProperty(name = "webmduc247.integration-mode", havingValue = "mock")
class MockOutboxDispatcher {
    private static final Logger LOG = LoggerFactory.getLogger(MockOutboxDispatcher.class);

    private final JdbcClient jdbc;
    private final ObjectMapper json;
    private final TransactionTemplate transactions;
    private final MockMarketplace marketplace;
    private final Behavior behavior;

    MockOutboxDispatcher(JdbcClient jdbc, ObjectMapper json, PlatformTransactionManager transactionManager,
            MockMarketplace marketplace, @Value("${webmduc247.mock-delivery-behavior}") Behavior behavior) {
        this.jdbc = jdbc;
        this.json = json;
        this.transactions = new TransactionTemplate(transactionManager);
        this.marketplace = marketplace;
        this.behavior = behavior;
    }

    @Scheduled(fixedDelay = 1_000)
    void dispatchDueEvents() {
        for (int batch = 0; batch < 20; batch++) {
            if (!Boolean.TRUE.equals(transactions.execute(transaction -> dispatchOne()))) {
                return;
            }
        }
    }

    private boolean dispatchOne() {
        var next = jdbc.sql("""
                SELECT item.id, item.event_id, item.event_type, item.payload, item.attempt_count
                FROM delivery_outbox item
                WHERE item.status = 'PENDING' AND item.next_attempt_at <= statement_timestamp()
                    AND (item.event_type = 'ShipmentAccepted.v1' OR EXISTS (
                        SELECT 1 FROM delivery_outbox accepted WHERE accepted.shipment_id = item.shipment_id
                            AND accepted.event_type = 'ShipmentAccepted.v1' AND accepted.status = 'SENT'))
                ORDER BY item.next_attempt_at, item.id LIMIT 1 FOR UPDATE OF item SKIP LOCKED
                """)
                .query((row, index) -> new PendingEvent(row.getLong("id"), row.getObject("event_id", UUID.class),
                        row.getString("event_type"), row.getString("payload"), row.getInt("attempt_count")))
                .optional();
        if (next.isEmpty()) {
            return false;
        }

        PendingEvent item = next.orElseThrow();
        Result result = send(item);
        long retrySeconds = Math.min(60, 1L << (Math.min(item.attemptCount(), 5) + 1));
        jdbc.sql("""
                UPDATE delivery_outbox SET status = :status, attempt_count = attempt_count + 1, last_error = :error,
                    sent_at = CASE WHEN :status = 'SENT' THEN statement_timestamp() END,
                    next_attempt_at = CASE WHEN :status = 'PENDING'
                        THEN statement_timestamp() + :retrySeconds * INTERVAL '1 second' ELSE next_attempt_at END
                WHERE id = :id
                """)
                .param("id", item.id())
                .param("status", result.status().name())
                .param("error", result.error())
                .param("retrySeconds", retrySeconds)
                .update();
        if (result.status() == Status.FAILED) {
            LOG.warn("OUTBOX_REJECTED eventId={} eventType={}", item.eventId(), item.eventType());
        }
        return true;
    }

    private Result send(PendingEvent item) {
        DeliveryEvent event;
        try {
            event = json.readValue(item.payload(), DeliveryEvent.class);
        } catch (JsonProcessingException exception) {
            return new Result(Status.FAILED, "Invalid delivery event payload");
        }
        if (event == null || !item.eventId().equals(event.eventId()) || !item.eventType().equals(event.eventType())
                || event.shopOrderId() == null || event.shopOrderId().isBlank()
                || event.shipmentRef() == null || event.shipmentRef().isBlank()) {
            return new Result(Status.FAILED, "Invalid delivery event payload");
        }

        boolean firstAttempt = item.attemptCount() == 0;
        if (behavior == Behavior.OFFLINE || behavior == Behavior.TEMPORARY_ONCE && firstAttempt) {
            return new Result(Status.PENDING, "Marketplace temporarily unavailable");
        }
        var rejection = marketplace.acceptDeliveryEvent(event, item.payload());
        if (rejection.isPresent()) {
            return new Result(Status.FAILED, rejection.orElseThrow());
        }
        if (behavior == Behavior.LOST_RESPONSE_ONCE && firstAttempt) {
            return new Result(Status.PENDING, "Marketplace response lost after processing");
        }
        return new Result(Status.SENT, null);
    }

    private enum Behavior { NORMAL, OFFLINE, TEMPORARY_ONCE, LOST_RESPONSE_ONCE }
    private enum Status { PENDING, SENT, FAILED }
    private record PendingEvent(long id, UUID eventId, String eventType, String payload, int attemptCount) {}
    private record Result(Status status, String error) {}
}
