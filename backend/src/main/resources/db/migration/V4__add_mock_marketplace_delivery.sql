CREATE TABLE mock_marketplace_order (
    shop_order_id text PRIMARY KEY,
    order_version bigint NOT NULL CHECK (order_version >= 0),
    status text NOT NULL CHECK (status IN ('PREPARING', 'READY_TO_SHIP', 'SHIPPING', 'DELIVERED')),
    shipment_ref text,
    CHECK ((shipment_ref IS NOT NULL) = (status IN ('SHIPPING', 'DELIVERED')))
);

CREATE TABLE mock_delivery_receipt (
    event_id uuid PRIMARY KEY,
    shop_order_id text NOT NULL REFERENCES mock_marketplace_order (shop_order_id),
    payload jsonb NOT NULL,
    received_at timestamptz NOT NULL DEFAULT statement_timestamp()
);

-- A delivery recorded before the mock sender existed is still awaiting marketplace acceptance.
INSERT INTO mock_marketplace_order (shop_order_id, order_version, status)
SELECT shop_order_id, last_order_version,
    CASE WHEN ready_order_version = last_order_version THEN 'READY_TO_SHIP' ELSE 'PREPARING' END
FROM shipment
WHERE shop_order_id IN ('DEMO-ORDER-001', 'DEMO-ORDER-002');
