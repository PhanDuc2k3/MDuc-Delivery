package com.mduc.delivery.shipment;

import jakarta.validation.Valid;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@ConditionalOnProperty(name = "webmduc247.integration-mode", havingValue = "mock")
class OrderEventController {
    private final MockWebMduc247Orders orders;

    OrderEventController(MockWebMduc247Orders orders) {
        this.orders = orders;
    }

    @PostMapping("/internal/order-events")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void receive(@Valid @RequestBody OrderEvent event) {
        orders.receive(event);
    }
}
