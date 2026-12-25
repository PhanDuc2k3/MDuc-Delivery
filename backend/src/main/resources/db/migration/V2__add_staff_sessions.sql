ALTER TABLE staff_account ADD COLUMN demo_only boolean NOT NULL DEFAULT false;

CREATE TABLE staff_session (
    token_hash bytea PRIMARY KEY CHECK (octet_length(token_hash) = 32),
    staff_account_id bigint NOT NULL REFERENCES staff_account (id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);

CREATE INDEX staff_session_account_expires_idx ON staff_session (staff_account_id, expires_at);
