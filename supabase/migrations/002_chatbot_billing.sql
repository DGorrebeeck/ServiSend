-- Migration 002: AI chatbot fields + new billing tiers
-- Run in Supabase SQL editor after 001_initial_schema.sql

-- ─── businesses: new fields ───────────────────────────────────────────────────
ALTER TABLE businesses
    ADD COLUMN IF NOT EXISTS website_tier       TEXT    CHECK (website_tier IN ('simple', 'complex', 'bespoke')),
    ADD COLUMN IF NOT EXISTS is_one_time_client BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS has_chatbot        BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS working_hours      JSONB   DEFAULT '{"mon":"8am-5pm","tue":"8am-5pm","wed":"8am-5pm","thu":"8am-5pm","fri":"8am-5pm","sat":"closed","sun":"closed"}';

-- Widen the plan CHECK to allow new AI-chat plan slugs
ALTER TABLE businesses DROP CONSTRAINT IF EXISTS businesses_plan_check;
ALTER TABLE businesses ADD CONSTRAINT businesses_plan_check
    CHECK (plan IN ('starter','growth','pro','solo_ai','crew_ai','growth_ai'));

-- ─── subscriptions: widen plan CHECK ─────────────────────────────────────────
ALTER TABLE subscriptions DROP CONSTRAINT IF EXISTS subscriptions_plan_check;
ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_plan_check
    CHECK (plan IN ('starter','growth','pro','solo_ai','crew_ai','growth_ai'));

-- ─── messages: allow 'chat' type ─────────────────────────────────────────────
ALTER TABLE messages DROP CONSTRAINT IF EXISTS messages_type_check;
ALTER TABLE messages ADD CONSTRAINT messages_type_check
    CHECK (type IN ('quote_followup','appointment_reminder','review_request','manual','chat'));
