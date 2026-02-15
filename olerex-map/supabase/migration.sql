-- Olerex DOOH Map Planning Tool - Supabase Migration
-- Run this SQL in the Supabase SQL editor to create the required tables.

-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enable pg_trgm for trigram search (optional, for address search)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================================
-- Table: maps
-- ============================================================
CREATE TABLE IF NOT EXISTS maps (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- Table: map_locations
-- ============================================================
CREATE TABLE IF NOT EXISTS map_locations (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  map_id            uuid NOT NULL REFERENCES maps(id) ON DELETE CASCADE,
  location_id       text NOT NULL,
  address           text,
  screen_lon        double precision,
  screen_lat        double precision,
  elec_lon          double precision,
  elec_lat          double precision,
  original_comment  text,
  user_comment      text,
  status            text NOT NULL DEFAULT 'Ülevaatamisel'
                    CHECK (status IN ('Kinnitatud', 'Ülevaatamisel', 'Tagasilükatud')),
  complexity        integer NOT NULL DEFAULT 3
                    CHECK (complexity >= 1 AND complexity <= 5),
  screen_link       text,
  elec_link         text,
  katastrikaart_link text,

  UNIQUE(map_id, location_id)
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_map_locations_map_id ON map_locations(map_id);
CREATE INDEX IF NOT EXISTS idx_map_locations_status ON map_locations(status);

-- Trigram index for address search (optional but speeds up ILIKE queries)
CREATE INDEX IF NOT EXISTS idx_map_locations_address_trgm
  ON map_locations USING gin (address gin_trgm_ops);

-- ============================================================
-- RLS: Disabled for internal tool
-- ============================================================
ALTER TABLE maps ENABLE ROW LEVEL SECURITY;
ALTER TABLE map_locations ENABLE ROW LEVEL SECURITY;

-- Permissive policies (allow all operations with anon key)
CREATE POLICY "Allow all on maps" ON maps
  FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow all on map_locations" ON map_locations
  FOR ALL USING (true) WITH CHECK (true);
