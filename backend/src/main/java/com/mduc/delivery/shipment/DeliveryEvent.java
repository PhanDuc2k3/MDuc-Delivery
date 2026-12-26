package com.mduc.delivery.shipment;

import java.util.UUID;

record DeliveryEvent(UUID eventId, String eventType, String shopOrderId, String shipmentRef, Long readyOrderVersion) {
    static final String ACCEPTED = "ShipmentAccepted.v1";
    static final String DELIVERED = "ShipmentDelivered.v1";
}
