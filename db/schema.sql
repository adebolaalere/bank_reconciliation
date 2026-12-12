-- Reconciliation Suite: officer accounts and their audit trail (Neon / Postgres).
-- Run once in the Neon console's SQL Editor, on the database named in DATABASE_URL.
-- Holds no financial records: only who may sign in, their role, and what was changed.

CREATE TABLE officers (
  oracle_no            text PRIMARY KEY CHECK (oracle_no ~ '^[0-9]{3,20}$'),
  full_name            text NOT NULL CHECK (length(full_name) BETWEEN 1 AND 120),
  role                 text NOT NULL CHECK (role IN ('user', 'admin', 'super_admin')),
  salt                 text NOT NULL,           -- PBKDF2-SHA256 salt, base64
  hash                 text NOT NULL,           -- PBKDF2-SHA256 hash, base64 (never the password)
  iterations           integer NOT NULL,
  active               boolean NOT NULL DEFAULT true,
  must_change_password boolean NOT NULL DEFAULT true,
  failed_attempts      integer NOT NULL DEFAULT 0,
  locked_until         timestamptz,
  last_sign_in         timestamptz,
  created_at           timestamptz NOT NULL DEFAULT now(),
  created_by           text,
  updated_at           timestamptz NOT NULL DEFAULT now(),
  updated_by           text
);

CREATE TABLE officer_audit (
  id     bigserial PRIMARY KEY,
  at     timestamptz NOT NULL DEFAULT now(),
  actor  text NOT NULL,                         -- Oracle number of the officer who acted
  action text NOT NULL,
  target text,                                  -- Oracle number acted on
  detail text
);

CREATE INDEX officer_audit_at ON officer_audit (at DESC);
