package com.mduc.delivery.shipment;

import com.mduc.delivery.shipment.ShipmentDeliveryInfo.ContactPoint;
import java.util.List;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
@ConditionalOnProperty(name = "webmduc247.integration-mode", havingValue = "mock")
class MockWebMduc247Orders implements ApplicationRunner {
    private static final String GROUP_ID = "DEMO-GROUP-001";
    private static final String AREA_CODE = "DEMO_CITY";
    private static final ContactPoint DROP_CENTER =
            new ContactPoint("Điểm tiếp nhận thành phố demo", "Nhân viên điểm tiếp nhận", "0000000010");

    // Both fixtures represent prepaid shop orders in the mock marketplace.
    private static final List<MockOrder> ORDERS = List.of(
            new MockOrder("DEMO-ORDER-001", "DEMO-SHOP-001", OrderEvent.HandoverMethod.SHOP_PICKUP,
                    new ContactPoint("Shop mẫu A, thành phố demo", "Nhân viên shop A", "0000000001"),
                    new ContactPoint("Địa chỉ giao mẫu A, thành phố demo", "Người nhận A", "0000000002")),
            new MockOrder("DEMO-ORDER-002", "DEMO-SHOP-002", OrderEvent.HandoverMethod.DROP_CENTER,
                    new ContactPoint("Shop mẫu B, thành phố demo", "Nhân viên shop B", "0000000003"),
                    new ContactPoint("Địa chỉ giao mẫu B, thành phố demo", "Người nhận B", "0000000004")));

    private final MockMarketplace marketplace;

    MockWebMduc247Orders(MockMarketplace marketplace) {
        this.marketplace = marketplace;
    }

    @Override
    public void run(ApplicationArguments args) {
        for (MockOrder order : ORDERS) {
            receive(new OrderEvent("ready-" + order.shopOrderId(), "OrderReadyForShipment.v1",
                    order.shopOrderId(), GROUP_ID, order.storeId(), OrderEvent.Status.READY_TO_SHIP,
                    1L, order.defaultMethod()));
        }
    }

    void receive(OrderEvent event) {
        MockOrder order = ORDERS.stream()
                .filter(candidate -> candidate.shopOrderId().equals(event.shopOrderId()))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown mock order"));
        if (!GROUP_ID.equals(event.groupId()) || !order.storeId().equals(event.storeId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mock order references do not match");
        }

        OrderEvent.HandoverMethod method = event.handoverMethod() != null
                ? event.handoverMethod() : order.defaultMethod();
        ContactPoint pickup = method == OrderEvent.HandoverMethod.SHOP_PICKUP ? order.shop() : DROP_CENTER;
        marketplace.receiveOrderEvent(event, new ShipmentDeliveryInfo(method, AREA_CODE, pickup, order.delivery()));
    }

    private record MockOrder(String shopOrderId, String storeId, OrderEvent.HandoverMethod defaultMethod,
                             ContactPoint shop, ContactPoint delivery) {}
}
