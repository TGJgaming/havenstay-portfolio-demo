-- ============================================================================
-- STAYCATION HavenStay Suites - SUPABASE POSTGRESQL SCHEMA & REALTIME SETUP
-- Supports 22-Hour Overnight Stays & 10-Hour Express Stays
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. UNITS TABLE (Suite A & Suite B)
CREATE TABLE IF NOT EXISTS public.units (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  bed_setup TEXT NOT NULL,
  check_in_time TEXT NOT NULL,
  check_out_time TEXT NOT NULL,
  duration_hours INTEGER NOT NULL DEFAULT 22,
  weekday_rate INTEGER NOT NULL DEFAULT 1800,
  weekend_rate INTEGER NOT NULL DEFAULT 2000,
  short_weekday_rate INTEGER NOT NULL DEFAULT 1200,
  short_weekend_rate INTEGER NOT NULL DEFAULT 1400,
  extra_pax_rate INTEGER NOT NULL DEFAULT 300,
  reservation_fee INTEGER NOT NULL DEFAULT 1000,
  short_reservation_fee INTEGER NOT NULL DEFAULT 500,
  base_capacity INTEGER NOT NULL DEFAULT 2,
  max_capacity INTEGER NOT NULL DEFAULT 4,
  wifi_info TEXT NOT NULL,
  tv_info TEXT NOT NULL,
  karaoke_info TEXT NOT NULL,
  console_info TEXT NOT NULL,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. BOOKINGS TABLE (Supports '22hr' and '10hr' stays)
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  reference_code TEXT UNIQUE NOT NULL,
  unit_id TEXT NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  unit_name TEXT NOT NULL,
  stay_type TEXT NOT NULL DEFAULT '22hr' CHECK (stay_type IN ('22hr', '10hr')),
  check_in_time TEXT NOT NULL DEFAULT '2:00 PM',
  check_out_time TEXT NOT NULL DEFAULT '12:00 NN',
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  guest_facebook TEXT,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  nights INTEGER NOT NULL DEFAULT 1,
  weekday_nights INTEGER NOT NULL DEFAULT 0,
  weekend_nights INTEGER NOT NULL DEFAULT 0,
  pax INTEGER NOT NULL DEFAULT 2,
  companions JSONB NOT NULL DEFAULT '[]'::jsonb,
  pool_access BOOLEAN NOT NULL DEFAULT FALSE,
  pool_pax INTEGER NOT NULL DEFAULT 0,
  pool_fee INTEGER NOT NULL DEFAULT 0,
  parking_needed BOOLEAN NOT NULL DEFAULT FALSE,
  room_subtotal INTEGER NOT NULL,
  extra_pax_fee INTEGER NOT NULL DEFAULT 0,
  total_price INTEGER NOT NULL,
  reservation_fee INTEGER NOT NULL DEFAULT 1000,
  balance_due INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  payment_ref TEXT NOT NULL,
  payment_proof_url TEXT,
  valid_id_url TEXT,
  special_requests TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  balance_paid BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. BLOCKED DATES TABLE (Single-date or range blocks via 1-click Admin Calendar)
CREATE TABLE IF NOT EXISTS public.blocked_dates (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL DEFAULT 'Blocked by Admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. SITE & PAYMENT SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  property_name TEXT NOT NULL DEFAULT 'HavenStay Suites',
  property_location TEXT NOT NULL DEFAULT 'Metro Residences, near SM Fairview, Central District',
  admin_email TEXT NOT NULL DEFAULT 'demo@havenstay.com',
  facebook_url TEXT NOT NULL DEFAULT 'https://example.com',
  pool_weekday_rate INTEGER NOT NULL DEFAULT 150,
  pool_weekend_rate INTEGER NOT NULL DEFAULT 300,
  payment_channels JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_unit_dates ON public.bookings (unit_id, check_in, check_out, status);
CREATE INDEX IF NOT EXISTS idx_blocked_unit_dates ON public.blocked_dates (unit_id, start_date, end_date);

ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_dates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read units" ON public.units;
CREATE POLICY "Allow public read units" ON public.units FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow admin update units" ON public.units;
CREATE POLICY "Allow admin update units" ON public.units FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read and insert bookings" ON public.bookings;
CREATE POLICY "Allow public read and insert bookings" ON public.bookings FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read and manage blocked_dates" ON public.blocked_dates;
CREATE POLICY "Allow public read and manage blocked_dates" ON public.blocked_dates FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read and manage settings" ON public.settings;
CREATE POLICY "Allow public read and manage settings" ON public.settings FOR ALL USING (true) WITH CHECK (true);

ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.blocked_dates;
ALTER PUBLICATION supabase_realtime ADD TABLE public.units;
ALTER PUBLICATION supabase_realtime ADD TABLE public.settings;
