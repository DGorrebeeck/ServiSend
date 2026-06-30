-- ServiSend initial schema
-- Run in Supabase SQL editor or via supabase db push

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── businesses ───────────────────────────────────────────────────────────────
CREATE TABLE businesses (
    id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    name                  TEXT        NOT NULL,
    trade_type            TEXT        NOT NULL,
    slug                  TEXT        UNIQUE NOT NULL,
    custom_domain         TEXT        UNIQUE,
    plan                  TEXT        NOT NULL DEFAULT 'starter'
                              CHECK (plan IN ('starter', 'growth', 'pro')),
    stripe_customer_id    TEXT,
    stripe_subscription_id TEXT,
    google_place_id       TEXT,
    language_pref         TEXT        NOT NULL DEFAULT 'es'
                              CHECK (language_pref IN ('en', 'es', 'bilingual')),
    setup_fee_paid        BOOLEAN     NOT NULL DEFAULT FALSE,
    contract_end_date     DATE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── users ────────────────────────────────────────────────────────────────────
CREATE TABLE users (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id   UUID        NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name          TEXT        NOT NULL,
    phone         TEXT,
    email         TEXT        UNIQUE NOT NULL,
    role          TEXT        NOT NULL DEFAULT 'owner'
                      CHECK (role IN ('owner', 'admin', 'tech')),
    language_pref TEXT        NOT NULL DEFAULT 'es'
                      CHECK (language_pref IN ('en', 'es')),
    invited_at    TIMESTAMPTZ,
    joined_at     TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── customers ────────────────────────────────────────────────────────────────
CREATE TABLE customers (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id   UUID        NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    name          TEXT        NOT NULL,
    phone         TEXT,
    email         TEXT,
    language_pref TEXT        NOT NULL DEFAULT 'es'
                      CHECK (language_pref IN ('en', 'es')),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── jobs ─────────────────────────────────────────────────────────────────────
CREATE TABLE jobs (
    id               UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id      UUID        NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    assigned_user_id UUID        REFERENCES users(id) ON DELETE SET NULL,
    customer_id      UUID        NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    trade_type       TEXT        NOT NULL,
    status           TEXT        NOT NULL DEFAULT 'quoted'
                         CHECK (status IN ('quoted', 'scheduled', 'in_progress', 'completed', 'cancelled')),
    scheduled_at     TIMESTAMPTZ,
    completed_at     TIMESTAMPTZ,
    notes            TEXT,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── messages ─────────────────────────────────────────────────────────────────
CREATE TABLE messages (
    id               UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    job_id           UUID        REFERENCES jobs(id) ON DELETE SET NULL,
    customer_id      UUID        NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    type             TEXT        NOT NULL
                         CHECK (type IN ('quote_followup', 'appointment_reminder', 'review_request', 'manual')),
    direction        TEXT        NOT NULL CHECK (direction IN ('inbound', 'outbound')),
    body_original    TEXT        NOT NULL,
    body_translated  TEXT,
    language_from    TEXT,
    language_to      TEXT,
    sent_at          TIMESTAMPTZ,
    delivered        BOOLEAN     DEFAULT FALSE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── message_sequences ────────────────────────────────────────────────────────
CREATE TABLE message_sequences (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id   UUID        NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    job_id        UUID        REFERENCES jobs(id) ON DELETE SET NULL,
    trigger_type  TEXT        NOT NULL
                      CHECK (trigger_type IN ('quote_sent', 'job_completed', 'appointment_created')),
    scheduled_for TIMESTAMPTZ NOT NULL,
    sent          BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── website_content ──────────────────────────────────────────────────────────
CREATE TABLE website_content (
    id            UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id   UUID        NOT NULL UNIQUE REFERENCES businesses(id) ON DELETE CASCADE,
    business_name TEXT        NOT NULL,
    tagline       TEXT,
    phone         TEXT,
    email         TEXT,
    address       TEXT,
    services      JSONB       NOT NULL DEFAULT '[]',
    about         TEXT,
    logo_url      TEXT,
    color_primary TEXT        NOT NULL DEFAULT '#2563EB',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── subscriptions ────────────────────────────────────────────────────────────
CREATE TABLE subscriptions (
    id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id           UUID        NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
    plan                  TEXT        NOT NULL CHECK (plan IN ('starter', 'growth', 'pro')),
    seat_limit            INTEGER     NOT NULL DEFAULT 1,
    monthly_price         NUMERIC(10,2) NOT NULL,
    setup_fee             NUMERIC(10,2) NOT NULL DEFAULT 0,
    contract_months       INTEGER     NOT NULL DEFAULT 12,
    start_date            DATE        NOT NULL DEFAULT CURRENT_DATE,
    early_termination_fee NUMERIC(10,2) DEFAULT 0,
    status                TEXT        NOT NULL DEFAULT 'active'
                              CHECK (status IN ('active', 'past_due', 'cancelled', 'trialing')),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── indexes ──────────────────────────────────────────────────────────────────
CREATE INDEX idx_businesses_slug            ON businesses(slug);
CREATE INDEX idx_businesses_custom_domain   ON businesses(custom_domain);
CREATE INDEX idx_users_business_id          ON users(business_id);
CREATE INDEX idx_users_email                ON users(email);
CREATE INDEX idx_customers_business_id      ON customers(business_id);
CREATE INDEX idx_customers_phone            ON customers(phone);
CREATE INDEX idx_jobs_business_id           ON jobs(business_id);
CREATE INDEX idx_jobs_customer_id           ON jobs(customer_id);
CREATE INDEX idx_jobs_status                ON jobs(status);
CREATE INDEX idx_messages_job_id            ON messages(job_id);
CREATE INDEX idx_messages_customer_id       ON messages(customer_id);
CREATE INDEX idx_msg_seq_business_id        ON message_sequences(business_id);
CREATE INDEX idx_msg_seq_scheduled_for      ON message_sequences(scheduled_for) WHERE sent = FALSE;
CREATE INDEX idx_subscriptions_business_id  ON subscriptions(business_id);

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE businesses        ENABLE ROW LEVEL SECURITY;
ALTER TABLE users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers         ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs              ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages          ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_content   ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions     ENABLE ROW LEVEL SECURITY;

-- Users can only see rows belonging to their own business.
-- The helper function reads the business_id stored in the JWT claims
-- (populated by Supabase Auth via app_metadata).

CREATE OR REPLACE FUNCTION auth_business_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT (auth.jwt() -> 'app_metadata' ->> 'business_id')::UUID;
$$;

-- businesses: owner sees only their own record
CREATE POLICY "business_isolation" ON businesses
    USING (id = auth_business_id());

-- all tenant-scoped tables share the same pattern
CREATE POLICY "tenant_isolation" ON users             USING (business_id = auth_business_id());
CREATE POLICY "tenant_isolation" ON customers         USING (business_id = auth_business_id());
CREATE POLICY "tenant_isolation" ON jobs              USING (business_id = auth_business_id());
CREATE POLICY "tenant_isolation" ON message_sequences USING (business_id = auth_business_id());
CREATE POLICY "tenant_isolation" ON website_content   USING (business_id = auth_business_id());
CREATE POLICY "tenant_isolation" ON subscriptions     USING (business_id = auth_business_id());

-- messages are scoped via customer → business
CREATE POLICY "tenant_isolation" ON messages
    USING (
        customer_id IN (
            SELECT id FROM customers WHERE business_id = auth_business_id()
        )
    );
