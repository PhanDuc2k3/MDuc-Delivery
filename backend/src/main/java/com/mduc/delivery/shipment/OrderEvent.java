package com.mduc.delivery.shipment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

record OrderEvent(
        @NotBlank @Size(max = 128) String eventId,
        @NotBlank @Size(max = 128) String eventType,
        @NotBlank @Size(max = 128) String shopOrderId,
        @NotBlank @Size(max = 128) String groupId,
        @NotBlank @Size(max = 128) String storeId,
        @NotNull Status status,
        @NotNull @PositiveOrZero Long version,
        HandoverMethod handoverMethod) {

    enum Status {
        READY_TO_SHIP,
        PREPARING
    }

    enum HandoverMethod {
        SHOP_PICKUP,
        DROP_CENTER
    }
}
