CREATE TABLE order_event_receipt (
    event_id text PRIMARY KEY CHECK (btrim(event_id) <> ''),
    shop_order_id text NOT NULL CHECK (btrim(shop_order_id) <> ''),
    order_version bigint NOT NULL CHECK (order_version >= 0),
    received_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX order_event_receipt_order_version_idx ON order_event_receipt (shop_order_id, order_version DESC);
