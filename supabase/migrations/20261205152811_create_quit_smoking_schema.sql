/*
# Quit-smoking app schema (single-tenant, no auth)

1. New Tables
- `profile` — singleton row holding the user's settings: baseline cigarettes per day,
  pack price and currency, wake hour, weekly reduction pace, onboarding flag, start date.
- `cigarette_logs` — one row per cigarette smoked, with optional trigger tag
  (stress, coffee, boredom, social, after_meal, habit, other).
- `daily_targets` — per calendar day: the tapering target count and the actual count.
- `insights` — generated "body impact" explanations (cigarettes avoided, title, body, category).
- `milestones` — earned badges (code + earned date), e.g. "first_50_avoided".

2. Security
- RLS enabled on every table.
- This is a single-tenant app with NO sign-in screen: the anon-key client operates for
  its whole lifetime unauthenticated. All policies target `anon, authenticated` and use
  `USING/WITH CHECK (true)` because the data is intentionally shared for this device/app
  (no multi-user isolation exists by design).
- Full CRUD granted to `anon` + `authenticated` only (no other roles).
*/

CREATE TABLE IF NOT EXISTS profile (
  id boolean PRIMARY KEY DEFAULT true,
  baseline_per_day integer NOT NULL DEFAULT 10,
  pack_price numeric NOT NULL DEFAULT 8.00,
  currency text NOT NULL DEFAULT 'USD',
  wake_hour integer NOT NULL DEFAULT 7,
  weekly_reduction numeric NOT NULL DEFAULT 10,
  onboarding_complete boolean NOT NULL DEFAULT false,
  start_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cigarette_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  smoked_at timestamptz NOT NULL DEFAULT now(),
  trigger text,
  note text
);

CREATE TABLE IF NOT EXISTS daily_targets (
  date date PRIMARY KEY,
  target integer NOT NULL,
  actual integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  cigarettes_avoided integer NOT NULL,
  category text NOT NULL,
  title text NOT NULL,
  body text NOT NULL
);

CREATE TABLE IF NOT EXISTS milestones (
  code text PRIMARY KEY,
  earned_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE cigarette_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON profile TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON cigarette_logs TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON daily_targets TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON insights TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON milestones TO anon, authenticated;

DROP POLICY IF EXISTS "profile_public_read" ON profile;
CREATE POLICY "profile_public_read" ON profile FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "profile_public_insert" ON profile;
CREATE POLICY "profile_public_insert" ON profile FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "profile_public_update" ON profile;
CREATE POLICY "profile_public_update" ON profile FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "logs_public_read" ON cigarette_logs;
CREATE POLICY "logs_public_read" ON cigarette_logs FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "logs_public_insert" ON cigarette_logs;
CREATE POLICY "logs_public_insert" ON cigarette_logs FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "logs_public_delete" ON cigarette_logs;
CREATE POLICY "logs_public_delete" ON cigarette_logs FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "targets_public_read" ON daily_targets;
CREATE POLICY "targets_public_read" ON daily_targets FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "targets_public_insert" ON daily_targets;
CREATE POLICY "targets_public_insert" ON daily_targets FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "targets_public_update" ON daily_targets;
CREATE POLICY "targets_public_update" ON daily_targets FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "insights_public_read" ON insights;
CREATE POLICY "insights_public_read" ON insights FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "insights_public_insert" ON insights;
CREATE POLICY "insights_public_insert" ON insights FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "milestones_public_read" ON milestones;
CREATE POLICY "milestones_public_read" ON milestones FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "milestones_public_insert" ON milestones;
CREATE POLICY "milestones_public_insert" ON milestones FOR INSERT
TO anon, authenticated WITH CHECK (true);
