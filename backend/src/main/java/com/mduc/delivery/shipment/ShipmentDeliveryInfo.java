package com.mduc.delivery.shipment;

record ShipmentDeliveryInfo(OrderEvent.HandoverMethod handoverMethod, String areaCode,
                            ContactPoint pickup, ContactPoint delivery) {
    record ContactPoint(String address, String contactName, String contactPhone) {}
}
