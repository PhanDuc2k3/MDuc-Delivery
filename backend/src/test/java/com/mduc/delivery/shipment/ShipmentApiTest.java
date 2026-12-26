package com.mduc.delivery.shipment;

import static org.junit.jupiter.api.Assertions.*;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

import ch.qos.logback.classic.Logger;
import ch.qos.logback.classic.spi.ILoggingEvent;
import ch.qos.logback.classic.spi.ThrowableProxyUtil;
import ch.qos.logback.core.read.ListAppender;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mduc.delivery.DeliveryApplication;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.sql.DriverManager;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;
import java.util.function.BooleanSupplier;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.slf4j.LoggerFactory;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.testcontainers.DockerClientFactory;
import org.testcontainers.containers.PostgreSQLContainer;

class ShipmentApiTest {
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final HttpClient HTTP = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private static PostgreSQLContainer<?> postgres;
    private static String url;
    private static String user;
    private static String password;

    @BeforeAll
    static void connectPostgres() {
        url = System.getenv("MDUC_TEST_JDBC_URL");
        if (url != null && !url.isBlank()) {
            user = System.getenv().getOrDefault("MDUC_TEST_JDBC_USER", "postgres");
            password = System.getenv().getOrDefault("MDUC_TEST_JDBC_PASSWORD", "");
            return;
        }
        assumeTrue(DockerClientFactory.instance().isDockerAvailable(),
                "PostgreSQL integration requires Docker or MDUC_TEST_JDBC_URL");
        postgres = new PostgreSQLContainer<>("postgres:16").withCommand("postgres", "-c", "log_error_verbosity=terse");
        postgres.start();
        url = postgres.getJdbcUrl();
        user = postgres.getUsername();
        password = postgres.getPassword();
    }

    @AfterAll
    static void stopPostgres() {
        if (postgres != null) {
            postgres.stop();
        }
    }

    @Test
    void completesBothHandoversAndKeepsFailedAttempts() throws Exception {
        try (var scenario = new Scenario(); var api = scenario.start("NORMAL")) {
            Session courier = api.login("courier");
            Session desk = api.login("drop-center");
            long shop = api.shipmentId(1);
            long center = api.shipmentId(2);
            JsonNode waiting = api.get("/shipments?status=WAITING_PICKUP&size=1", courier, 200);
            assertEquals(1, waiting.path("items").size());
            assertTrue(waiting.path("hasNext").asBoolean());
            assertEquals(1, api.get("/shipments?status=WAITING_PICKUP&page=1&size=1", courier, 200).path("items").size());
            assertEquals("SHOP_PICKUP", api.detail(shop, courier).at("/shipment/handoverMethod").asText());
            assertEquals("DROP_CENTER", api.detail(center, courier).at("/shipment/handoverMethod").asText());
            assertNotEquals(api.detail(shop, courier).at("/shipment/pickup/address"),
                    api.detail(center, courier).at("/shipment/pickup/address"));
            assertFalse(api.detail(shop, courier).at("/shipment/delivery/address").asText().isBlank());

            api.pickup(shop, courier, 1, 204);
            api.pickup(center, desk, 1, 204);
            assertEquals(2, api.get("/shipments?status=IN_TRANSIT", courier, 200).path("items").size());
            api.post(shop, "delivery-failures", courier, "{\"reason\":\"Customer asked to reschedule\"}", 204);
            assertEquals("IN_TRANSIT", api.detail(shop, courier).at("/shipment/status").asText());
            api.post(shop, "deliver", courier, null, 204);
            api.post(center, "deliver", courier, null, 204);
            await(() -> api.synced(shop, courier) && api.synced(center, courier));
            assertEquals(2, api.get("/shipments?status=DELIVERED", courier, 200).path("items").size());
            assertEquals(2L, api.jdbc.sql("SELECT count(*) FROM mock_marketplace_order WHERE status='DELIVERED'").query(Long.class).single());
            assertHistory(api.detail(shop, courier), "PICKED_UP", courier.id(), null);
            assertHistory(api.detail(center, courier), "PICKED_UP", desk.id(), null);
            assertHistory(api.detail(shop, courier), "DELIVERY_FAILED", courier.id(), "Customer asked to reschedule");
            assertHistory(api.detail(shop, courier), "DELIVERED", courier.id(), null);
            assertHistory(api.detail(center, courier), "DELIVERED", courier.id(), null);
        }
    }

    @Test
    void rejectsEarlyDeliveryAndDeduplicatesConcurrentPickupAndOrderEvents() throws Exception {
        try (var scenario = new Scenario(); var api = scenario.start("NORMAL")) {
            Session courier = api.login("courier");
            long shop = api.shipmentId(1);
            assertEquals(1L, api.jdbc.sql("SELECT count(DISTINCT group_id) FROM shipment").query(Long.class).single());
            api.post(shop, "deliver", courier, null, 409);
            assertEquals(0L, api.jdbc.sql("SELECT count(*) FROM delivery_outbox").query(Long.class).single());
            var first = CompletableFuture.runAsync(() -> api.pickup(shop, courier, 1, 204));
            var second = CompletableFuture.runAsync(() -> api.pickup(shop, courier, 1, 204));
            CompletableFuture.allOf(first, second).join();
            api.webhook(1, 1, true, "ready-DEMO-ORDER-001", 204);
            assertEquals(shop, api.shipmentId(1));
            assertEquals(2L, api.jdbc.sql("SELECT count(*) FROM shipment").query(Long.class).single());
            assertEquals(1L, api.jdbc.sql("SELECT count(*) FROM delivery_outbox").query(Long.class).single());
            assertHistory(api.detail(shop, courier), "PICKED_UP", courier.id(), null);
            await(() -> api.synced(shop, courier));
            api.webhook(1, 2, false, "withdraw-after-sent", 409);
            assertEquals("IN_TRANSIT", api.detail(shop, courier).at("/shipment/status").asText());
        }
    }

    @Test
    void recoversFromOutageAndBlocksDeliveryBehindRejectedPickup() throws Exception {
        try (var scenario = new Scenario()) {
            long shop;
            long center;
            List<UUID> originalEvents;
            try (var api = scenario.start("OFFLINE")) {
                Session courier = api.login("courier");
                Session desk = api.login("drop-center");
                shop = api.shipmentId(1);
                center = api.shipmentId(2);
                api.webhook(1, 2, false, "withdraw-before-pickup", 204);
                assertEquals(1, api.get("/shipments", courier, 200).path("items").size());
                api.webhook(1, 3, true, "ready-again", 204);
                assertEquals(shop, api.shipmentId(1));
                api.pickup(shop, courier, 1, 409);
                api.pickup(shop, courier, 3, 204);
                api.pickup(center, desk, 1, 204);
                api.post(shop, "deliver", courier, null, 204);
                api.post(center, "deliver", courier, null, 204);
                await(() -> api.jdbc.sql("SELECT count(*) FROM delivery_outbox WHERE attempt_count > 0")
                        .query(Long.class).single() == 2);
                assertEquals("Chờ đồng bộ", api.detail(shop, courier).at("/sync/label").asText());
                assertEquals("DELIVERED", api.detail(shop, courier).at("/shipment/status").asText());
                assertEquals(0L, api.jdbc.sql("SELECT count(*) FROM mock_delivery_receipt").query(Long.class).single());
                api.webhook(2, 2, false, "withdraw-during-outage", 204);
                api.webhook(2, 3, true, "ready-during-outage", 204);
                originalEvents = api.eventIds();
            }
            try (var api = scenario.start("NORMAL")) {
                Session manager = api.login("manager");
                Session courier = api.login("courier");
                await(() -> api.synced(shop, courier) && api.detail(center, manager).at("/sync/status").asText().equals("FAILED"));
                assertEquals(originalEvents, api.eventIds());
                assertEquals(List.of("ShipmentAccepted.v1", "ShipmentDelivered.v1"), api.jdbc.sql("""
                        SELECT payload->>'eventType' FROM mock_delivery_receipt ORDER BY received_at
                        """).query(String.class).list());
                assertEquals(0, api.jdbc.sql("""
                        SELECT attempt_count FROM delivery_outbox WHERE shipment_id = :id AND event_type='ShipmentDelivered.v1'
                        """).param("id", center).query(Integer.class).single());
                assertTrue(api.detail(center, manager).at("/sync/lastError").asText().contains("readiness"));
                assertTrue(api.detail(center, courier).at("/sync/lastError").isNull());
                assertEquals("DELIVERED", api.detail(center, manager).at("/shipment/status").asText());
                assertTrue(api.detail(center, manager).path("history").toString().contains("PREPARATION_CONFLICT"));
            }
        }
    }

    @Test
    void retriesLostResponsesWithoutDuplicateMarketplaceReceipts() throws Exception {
        try (var scenario = new Scenario(); var api = scenario.start("LOST_RESPONSE_ONCE")) {
            Session courier = api.login("courier");
            long shop = api.shipmentId(1);
            api.pickup(shop, courier, 1, 204);
            api.post(shop, "deliver", courier, null, 204);
            List<UUID> ids = api.eventIds();
            await(() -> api.synced(shop, courier));
            assertEquals(List.of(2, 2), api.jdbc.sql("SELECT attempt_count FROM delivery_outbox ORDER BY id").query(Integer.class).list());
            assertEquals(ids, api.jdbc.sql("SELECT event_id FROM mock_delivery_receipt ORDER BY received_at").query(UUID.class).list());
        }
    }

    @Test
    void protectsRecipientDataAndRollsBackWithoutLoggingBodies() throws Exception {
        try (var scenario = new Scenario(); var api = scenario.start("OFFLINE", "--debug=true")) {
            Logger root = (Logger) LoggerFactory.getLogger(Logger.ROOT_LOGGER_NAME);
            ListAppender<ILoggingEvent> captured = new ListAppender<>();
            captured.start();
            root.addAppender(captured);
            Session courier;
            try {
                courier = api.login("courier");
                Session manager = api.login("manager");
                long shop = api.shipmentId(1);
                api.jdbc.sql("UPDATE shipment SET delivery_contact_name = :name WHERE id = :id")
                        .param("id", shop).param("name", "M6_PRIVATE_RECIPIENT").update();
                assertEquals("M6_PRIVATE_RECIPIENT", api.detail(shop, courier).at("/shipment/delivery/contactName").asText());
                assertTrue(api.request("GET", "/shipments/" + shop, courier, null, null, 200)
                        .headers().firstValue("Cache-Control").orElse("").contains("no-store"));
                assertFalse(api.get("/shipments", courier, 200).toString().contains("M6_PRIVATE_RECIPIENT"));
                api.get("/shipments/" + shop, null, 401);
                api.pickup(shop, manager, 1, 403);
                api.jdbc.sql("UPDATE staff_account SET area_code = 'OTHER_CITY' WHERE id = :id").param("id", courier.id()).update();
                assertTrue(api.get("/shipments", courier, 200).path("items").isEmpty());
                assertFalse(api.get("/shipments/" + shop, courier, 403).toString().contains("M6_PRIVATE_RECIPIENT"));
                api.pickup(shop, courier, 1, 403);
                api.jdbc.sql("UPDATE staff_account SET area_code = 'DEMO_CITY' WHERE id = :id").param("id", courier.id()).update();
                api.pickup(shop, courier, 1, 204);
                api.post(shop, "delivery-failures", courier, "{\"reason\":\" \"}", 400);
                api.get("/shipments/999999", courier, 404);
                api.jdbc.sql("ALTER TABLE shipment_history ADD CONSTRAINT m6_force_rollback CHECK (reason IS NULL)").update();
                JsonNode before = api.detail(shop, courier).path("shipment");
                api.post(shop, "delivery-failures", courier, "{\"reason\":\"M6_PRIVATE_REASON\"}", 500);
                assertEquals(before, api.detail(shop, courier).path("shipment"));
                assertHistory(api.detail(shop, courier), "PICKED_UP", courier.id(), null);
                assertEquals(0L, api.jdbc.sql("SELECT count(*) FROM shipment_history WHERE action='DELIVERY_FAILED'")
                        .query(Long.class).single());
            } finally {
                root.detachAppender(captured);
                captured.stop();
            }
            List<String> logs = captured.list.stream().map(event -> event.getFormattedMessage()
                    + (event.getThrowableProxy() == null ? "" : ThrowableProxyUtil.asString(event.getThrowableProxy()))).toList();
            assertTrue(logs.stream().anyMatch(line -> line.contains("m6_force_rollback")));
            for (String sensitive : List.of("M6_PRIVATE_RECIPIENT", "M6_PRIVATE_REASON", scenario.demoPassword, courier.token())) {
                assertFalse(logs.stream().anyMatch(line -> line.contains(sensitive)), "A sensitive value was written to the log");
            }
        }
    }

    private static void assertHistory(JsonNode detail, String action, long staff, String reason) {
        List<JsonNode> matching = new ArrayList<>();
        detail.path("history").forEach(entry -> {
            if (action.equals(entry.path("action").asText())) {
                matching.add(entry);
            }
        });
        assertEquals(1, matching.size(), action);
        JsonNode entry = matching.getFirst();
        assertEquals(staff, entry.path("staffAccountId").asLong());
        assertFalse(entry.path("occurredAt").asText().isBlank());
        assertEquals(reason, entry.path("reason").asText(null));
    }

    private static void await(BooleanSupplier condition) throws InterruptedException {
        long deadline = System.nanoTime() + Duration.ofSeconds(25).toNanos();
        do {
            if (condition.getAsBoolean()) {
                return;
            }
            Thread.sleep(100);
        } while (System.nanoTime() < deadline);
        fail("Expected asynchronous database or API state was not reached");
    }

    private static final class Scenario implements AutoCloseable {
        final String schema = "mduc_test_" + UUID.randomUUID().toString().replace("-", "");
        final String demoPassword = UUID.randomUUID().toString();
        final String webhookToken = UUID.randomUUID().toString();

        Api start(String behavior, String... extra) {
            List<String> options = new ArrayList<>(List.of("--server.address=127.0.0.1", "--server.port=0",
                    "--spring.datasource.url=" + url + (url.contains("?") ? "&" : "?") + "currentSchema=" + schema,
                    "--spring.datasource.username=" + user, "--spring.datasource.password=" + password,
                    "--spring.flyway.default-schema=" + schema, "--webmduc247.integration-mode=mock",
                    "--webmduc247.mock-delivery-behavior=" + behavior, "--webmduc247.order-event-token=" + webhookToken,
                    "--delivery.demo-password=" + demoPassword));
            options.addAll(List.of(extra));
            return new Api(this, new SpringApplicationBuilder(DeliveryApplication.class).run(options.toArray(String[]::new)));
        }

        @Override
        public void close() throws Exception {
            try (var connection = DriverManager.getConnection(url, user, password); var statement = connection.createStatement()) {
                statement.execute("DROP SCHEMA IF EXISTS " + schema + " CASCADE");
            }
        }
    }

    private record Session(String token, long id) {}

    private static final class Api implements AutoCloseable {
        private final Scenario scenario;
        private final ConfigurableApplicationContext context;
        private final String baseUrl;
        final JdbcClient jdbc;

        Api(Scenario scenario, ConfigurableApplicationContext context) {
            this.scenario = scenario;
            this.context = context;
            this.baseUrl = "http://127.0.0.1:" + context.getEnvironment().getRequiredProperty("local.server.port");
            this.jdbc = context.getBean(JdbcClient.class);
        }

        Session login(String name) {
            JsonNode response = body(request("POST", "/auth/login", null, """
                    {"email":"%s@demo.invalid","password":"%s"}
                    """.formatted(name, scenario.demoPassword), null, 200));
            return new Session(response.path("accessToken").asText(), response.at("/staff/id").asLong());
        }

        long shipmentId(int number) {
            return jdbc.sql("SELECT id FROM shipment WHERE shop_order_id = :orderId")
                    .param("orderId", "DEMO-ORDER-00" + number).query(Long.class).single();
        }

        List<UUID> eventIds() {
            return jdbc.sql("SELECT event_id FROM delivery_outbox ORDER BY id").query(UUID.class).list();
        }

        JsonNode get(String path, Session session, int status) {
            return body(request("GET", path, session, null, null, status));
        }

        JsonNode detail(long id, Session session) {
            return get("/shipments/" + id, session, 200);
        }

        boolean synced(long id, Session session) {
            return "SYNCED".equals(detail(id, session).at("/sync/status").asText());
        }

        void pickup(long id, Session session, int version, int status) {
            post(id, "pickup", session, "{\"readyOrderVersion\":" + version + "}", status);
        }

        void post(long id, String action, Session session, String payload, int status) {
            request("POST", "/shipments/" + id + "/" + action, session, payload, null, status);
        }

        void webhook(int order, int version, boolean ready, String id, int status) {
            request("POST", "/internal/order-events", null, """
                    {"eventId":"%s","eventType":"%s","status":"%s","version":%s,
                    "shopOrderId":"DEMO-ORDER-00%s","groupId":"DEMO-GROUP-001","storeId":"DEMO-SHOP-00%s"}
                    """.formatted(id, ready ? "OrderReadyForShipment.v1" : "OrderPreparationResumed.v1",
                    ready ? "READY_TO_SHIP" : "PREPARING", version, order, order), scenario.webhookToken, status);
        }

        HttpResponse<String> request(String method, String path, Session session, String payload, String webhookToken, int status) {
            var request = HttpRequest.newBuilder(URI.create(baseUrl + path)).timeout(Duration.ofSeconds(10));
            if (session != null) {
                request.header("Authorization", "Bearer " + session.token());
            }
            if (payload != null) {
                request.header("Content-Type", "application/json");
            }
            if (webhookToken != null) {
                request.header("X-Order-Event-Token", webhookToken);
            }
            request.method(method, payload == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(payload));
            try {
                var response = HTTP.send(request.build(), HttpResponse.BodyHandlers.ofString());
                assertEquals(status, response.statusCode(), method + " " + path);
                return response;
            } catch (IOException exception) {
                throw new AssertionError(exception);
            } catch (InterruptedException exception) {
                Thread.currentThread().interrupt();
                throw new AssertionError(exception);
            }
        }

        private JsonNode body(HttpResponse<String> response) {
            try {
                return JSON.readTree(response.body());
            } catch (IOException exception) {
                throw new AssertionError(exception);
            }
        }

        @Override
        public void close() {
            context.close();
        }
    }
}
