CREATE TABLE staff_account (
    id uuid PRIMARY KEY,
    username varchar(80) NOT NULL UNIQUE,
    password_hash varchar(100) NOT NULL,
    display_name varchar(120) NOT NULL,
    role varchar(32) NOT NULL CHECK (role IN ('COURIER', 'PICKUP_POINT_STAFF', 'MANAGER')),
    service_area varchar(32) NOT NULL,
    active boolean NOT NULL DEFAULT true
);

CREATE TABLE staff_session (
    token_hash char(64) PRIMARY KEY,
    staff_id uuid NOT NULL REFERENCES staff_account(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);

CREATE INDEX staff_session_staff_expires_idx ON staff_session(staff_id, expires_at);

CREATE TABLE shipment (
    id uuid PRIMARY KEY,
    shop_order_id uuid NOT NULL UNIQUE,
    tracking_code varchar(40) NOT NULL UNIQUE,
    shop_name varchar(120) NOT NULL,
    service_area varchar(32) NOT NULL,
    handover_method varchar(24) NOT NULL CHECK (handover_method IN ('SHOP_PICKUP', 'POINT_DROPOFF')),
    payment_status varchar(16) NOT NULL CHECK (payment_status IN ('PAID', 'PENDING')),
    status varchar(24) NOT NULL CHECK (status IN ('WAITING_PICKUP', 'PREPARATION_RESUMED', 'IN_TRANSIT', 'DELIVERED')),
    pickup_address text NOT NULL,
    delivery_address text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX shipment_area_created_idx ON shipment(service_area, created_at DESC, id DESC);
