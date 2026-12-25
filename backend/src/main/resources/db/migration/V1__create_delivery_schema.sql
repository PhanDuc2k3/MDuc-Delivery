CREATE TABLE staff_account (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email text NOT NULL CHECK (btrim(email) <> ''),
    password_hash text NOT NULL CHECK (btrim(password_hash) <> ''),
    role text NOT NULL CHECK (role IN ('COURIER', 'DROP_CENTER_STAFF', 'MANAGER')),
    area_code text NOT NULL CHECK (btrim(area_code) <> ''),
    active boolean NOT NULL DEFAULT true
);

CREATE UNIQUE INDEX staff_account_email_ci_idx ON staff_account (lower(email));

CREATE TABLE shipment (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shop_order_id text NOT NULL UNIQUE CHECK (btrim(shop_order_id) <> ''),
    group_id text NOT NULL,
    store_id text NOT NULL,
    shipment_ref text NOT NULL UNIQUE CHECK (btrim(shipment_ref) <> ''),
    last_order_version bigint NOT NULL CHECK (last_order_version >= 0),
    ready_order_version bigint CHECK (ready_order_version BETWEEN 0 AND last_order_version),
    handover_method text CHECK (handover_method IN ('SHOP_PICKUP', 'DROP_CENTER')),
    status text NOT NULL CHECK (status IN ('WAITING_PICKUP', 'PREPARATION_RESUMED', 'IN_TRANSIT', 'DELIVERED')),
    area_code text CHECK (btrim(area_code) <> ''),
    pickup_address text,
    pickup_contact_name text,
    pickup_contact_phone text,
    delivery_address text,
    delivery_contact_name text,
    delivery_contact_phone text,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    picked_up_at timestamptz,
    delivered_at timestamptz,
    CONSTRAINT shipment_ready_version_matches_status CHECK (
        (status = 'PREPARATION_RESUMED') = (ready_order_version IS NULL)
    ),
    CONSTRAINT shipment_timestamps_match_status CHECK (
        (picked_up_at IS NOT NULL) = (status IN ('IN_TRANSIT', 'DELIVERED'))
        AND (delivered_at IS NOT NULL) = (status = 'DELIVERED')
        AND (delivered_at IS NULL OR delivered_at >= picked_up_at)
    )
);

CREATE INDEX shipment_area_updated_idx ON shipment (area_code, updated_at DESC, id DESC);
CREATE INDEX shipment_area_status_updated_idx ON shipment (area_code, status, updated_at DESC, id DESC);

CREATE TABLE shipment_history (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shipment_id bigint NOT NULL REFERENCES shipment (id),
    action text NOT NULL CHECK (btrim(action) <> ''),
    previous_status text CHECK (previous_status IN ('WAITING_PICKUP', 'PREPARATION_RESUMED', 'IN_TRANSIT', 'DELIVERED')),
    resulting_status text NOT NULL CHECK (resulting_status IN ('WAITING_PICKUP', 'PREPARATION_RESUMED', 'IN_TRANSIT', 'DELIVERED')),
    source text NOT NULL CHECK (source IN ('STAFF', 'WEBMDUC247')),
    staff_account_id bigint REFERENCES staff_account (id),
    occurred_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reason text,
    CONSTRAINT shipment_history_actor_matches_source CHECK (
        (source = 'STAFF') = (staff_account_id IS NOT NULL)
    )
);

CREATE INDEX shipment_history_timeline_idx ON shipment_history (shipment_id, occurred_at, id);

CREATE TABLE delivery_outbox (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    shipment_id bigint NOT NULL REFERENCES shipment (id),
    event_id uuid NOT NULL UNIQUE,
    event_type text NOT NULL CHECK (event_type IN ('ShipmentAccepted.v1', 'ShipmentDelivered.v1')),
    payload jsonb NOT NULL,
    status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'SENT', 'FAILED')),
    attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
    next_attempt_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_error text,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    sent_at timestamptz,
    UNIQUE (shipment_id, event_type),
    CONSTRAINT delivery_outbox_sent_at_matches_status CHECK ((status = 'SENT') = (sent_at IS NOT NULL))
);

CREATE INDEX delivery_outbox_pending_idx ON delivery_outbox (next_attempt_at, id) WHERE status = 'PENDING';
