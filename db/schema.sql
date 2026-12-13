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

-- Saved reconciliations (added for saving work on the server). Each one is kept as compressed JSON, split into
-- parts of up to 1 MB so large ones fit through the web requests. "meta" is the short summary shown in lists.
-- Only the officer who owns a reconciliation can change it; super admins can see everyone's.

CREATE TABLE reconciliations (
  id         text PRIMARY KEY CHECK (id ~ '^[A-Za-z0-9_-]{1,64}$'),
  owner      text NOT NULL,                     -- Oracle number of the officer it belongs to
  type       text NOT NULL CHECK (type IN ('brs', 'clr')),
  enc        text NOT NULL CHECK (enc IN ('gz64', 'json')),
  meta       text NOT NULL,                     -- JSON summary: account, periods, status, latest difference
  upload     text NOT NULL,                     -- which set of parts is the current one
  parts      integer NOT NULL,
  bytes      integer NOT NULL,                  -- stored size, for the storage figure on the dashboard
  version    integer NOT NULL DEFAULT 1,        -- goes up by one at every save; stops two computers overwriting each other
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX reconciliations_owner ON reconciliations (owner);

CREATE TABLE reconciliation_parts (
  id         text NOT NULL,
  upload     text NOT NULL,
  n          integer NOT NULL,
  data       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (id, upload, n)
);
