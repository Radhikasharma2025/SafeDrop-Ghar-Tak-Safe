/*
# SafeDrop – Ghar Tak Safe: Core Schema

1. Purpose
   Creates the data model for the SafeDrop journey-safety assistant prototype:
   user profiles, trusted contacts, journeys, journey events, and alerts.
   All rows are owner-scoped to the authenticated user who created them.

2. New Tables
   - `profiles` — supplementary profile data keyed to auth.users (name, mobile, emergency preferences, privacy settings).
   - `trusted_contacts` — people the user trusts to receive simulated safety alerts.
   - `journeys` — a voluntarily started safe journey (start, destination, mode, status).
   - `journey_events` — timeline events for a journey (start, safety check, anomaly, completion).
   - `alerts` — simulated alerts dispatched to trusted contacts.

3. Security
   - RLS enabled on every table.
   - Owner-scoped CRUD policies for authenticated users (4 policies per table).
   - Child tables (trusted_contacts, journeys, journey_events, alerts) scoped via user_id or parent ownership.
   - `user_id` columns default to `auth.uid()` so inserts that omit it still pass WITH CHECK.

4. Notes
   - Precise location data is stored only for active journeys; old journeys retain approximate start/destination text.
   - `demo_only` flags mark simulated alerts so they are never mistaken for real dispatches.
*/

-- Profiles (extends auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  mobile text NOT NULL DEFAULT '',
  emergency_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  privacy_preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- Trusted contacts
CREATE TABLE IF NOT EXISTS trusted_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  relationship text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  priority int NOT NULL DEFAULT 1,
  can_receive_location boolean NOT NULL DEFAULT false,
  notification_preferences jsonb NOT NULL DEFAULT '{"in_app": true, "sms": false, "email": false}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE trusted_contacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_contacts" ON trusted_contacts;
CREATE POLICY "select_own_contacts" ON trusted_contacts FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_contacts" ON trusted_contacts;
CREATE POLICY "insert_own_contacts" ON trusted_contacts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_contacts" ON trusted_contacts;
CREATE POLICY "update_own_contacts" ON trusted_contacts FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_contacts" ON trusted_contacts;
CREATE POLICY "delete_own_contacts" ON trusted_contacts FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Journeys
CREATE TABLE IF NOT EXISTS journeys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  start_location text NOT NULL,
  destination text NOT NULL,
  start_lat double precision,
  start_lng double precision,
  dest_lat double precision,
  dest_lng double precision,
  travel_mode text NOT NULL DEFAULT 'walking',
  expected_duration_min int NOT NULL DEFAULT 30,
  status text NOT NULL DEFAULT 'active',
  consent_given boolean NOT NULL DEFAULT false,
  demo_mode boolean NOT NULL DEFAULT true,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  selected_contact_ids uuid[] NOT NULL DEFAULT '{}'
);

ALTER TABLE journeys ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_journeys" ON journeys;
CREATE POLICY "select_own_journeys" ON journeys FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_journeys" ON journeys;
CREATE POLICY "insert_own_journeys" ON journeys FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_journeys" ON journeys;
CREATE POLICY "update_own_journeys" ON journeys FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_journeys" ON journeys;
CREATE POLICY "delete_own_journeys" ON journeys FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Journey events
CREATE TABLE IF NOT EXISTS journey_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id uuid NOT NULL REFERENCES journeys(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  timestamp timestamptz NOT NULL DEFAULT now(),
  location text,
  description text NOT NULL DEFAULT '',
  risk_score int NOT NULL DEFAULT 0,
  resolved boolean NOT NULL DEFAULT false
);

ALTER TABLE journey_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_events" ON journey_events;
CREATE POLICY "select_own_events" ON journey_events FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_events" ON journey_events;
CREATE POLICY "insert_own_events" ON journey_events FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_events" ON journey_events;
CREATE POLICY "update_own_events" ON journey_events FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_events" ON journey_events;
CREATE POLICY "delete_own_events" ON journey_events FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Alerts
CREATE TABLE IF NOT EXISTS alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journey_id uuid REFERENCES journeys(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_type text NOT NULL,
  recipients jsonb NOT NULL DEFAULT '[]'::jsonb,
  location_shared jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  status text NOT NULL DEFAULT 'sent',
  demo_only boolean NOT NULL DEFAULT true
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_alerts" ON alerts;
CREATE POLICY "select_own_alerts" ON alerts FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_alerts" ON alerts;
CREATE POLICY "insert_own_alerts" ON alerts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_alerts" ON alerts;
CREATE POLICY "update_own_alerts" ON alerts FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_alerts" ON alerts;
CREATE POLICY "delete_own_alerts" ON alerts FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_trusted_contacts_user ON trusted_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_journeys_user ON journeys(user_id);
CREATE INDEX IF NOT EXISTS idx_journey_events_journey ON journey_events(journey_id);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id);