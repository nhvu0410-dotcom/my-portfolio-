-- =============================================================================
-- Project Inquiries Schema & Anti-Spam / Anti-DDoS Guards (Supabase / Postgres)
-- =============================================================================
--
-- 3-layer defense-in-depth architecture (Vercel Serverless + Supabase):
--
-- Layer 1 — Frontend (src/components/Contact.tsx + src/lib/inquiry.ts):
--   1. Zero Supabase URLs or keys in browser JS; submits only to POST /api/inquiry.
--   2. Hidden honeypot field ("website") to silently drop naive form bots.
--   3. Minimum fill time check (1.5s after mount) against instant submissions.
--   4. 60-second client-side cooldown stored in localStorage.
--
-- Layer 2 — Vercel Serverless Proxy (api/inquiry.ts):
--   1. Keeps SUPABASE_URL and SUPABASE_API_KEY strictly server-side (no VITE_ prefix).
--   2. Origin verification + 8KB payload cap + strict input validation.
--   3. In-memory IP sliding-window burst limiter (5 requests / 10 min / IP).
--   4. Hashes client IP with SHA-256 before passing ip_hash to Postgres
--      (raw IP addresses are never stored).
--
-- Layer 3 — Database (enforced by this script, even if callers bypass the API):
--   1. Row Level Security (RLS) + column-level INSERT-only grants for anon/authenticated.
--      No public SELECT / UPDATE / DELETE access; inquiries are readable only in the
--      Supabase Dashboard (or via service_role).
--   2. Strict CHECK constraints on field lengths, email format, language, and ip_hash.
--   3. Global circuit breaker trigger: max 20 inquiries/hour and 100 inquiries/day
--      across the entire table to cap storage/flood abuse.
--   4. Persistent per-IP-hash rate limit: max 5 inquiries per IP hash per hour.
--   5. Per-email rate limit: max 3 inquiries per email address per hour.
--   6. Duplicate guard: blocks identical (email + brief) submissions within 10 minutes.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.project_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  company text,
  brief text NOT NULL,
  language text NOT NULL DEFAULT 'en',
  source text NOT NULL DEFAULT 'portfolio',
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT project_inquiries_name_len
    CHECK (char_length(btrim(name)) BETWEEN 1 AND 120),
  CONSTRAINT project_inquiries_email_len
    CHECK (char_length(btrim(email)) BETWEEN 5 AND 254),
  CONSTRAINT project_inquiries_email_fmt
    CHECK (btrim(email) ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  CONSTRAINT project_inquiries_company_len
    CHECK (company IS NULL OR char_length(btrim(company)) <= 160),
  CONSTRAINT project_inquiries_brief_len
    CHECK (char_length(btrim(brief)) BETWEEN 1 AND 3000),
  CONSTRAINT project_inquiries_language_val
    CHECK (language IN ('en', 'vi', 'zh')),
  CONSTRAINT project_inquiries_source_len
    CHECK (char_length(btrim(source)) BETWEEN 1 AND 40),
  CONSTRAINT project_inquiries_ip_hash_len
    CHECK (ip_hash IS NULL OR char_length(ip_hash) <= 64)
);

-- Ensure existing tables created before ip_hash was introduced remain idempotent
ALTER TABLE public.project_inquiries
  ADD COLUMN IF NOT EXISTS ip_hash text;

ALTER TABLE public.project_inquiries
  DROP CONSTRAINT IF EXISTS project_inquiries_ip_hash_len;

ALTER TABLE public.project_inquiries
  ADD CONSTRAINT project_inquiries_ip_hash_len
  CHECK (ip_hash IS NULL OR char_length(ip_hash) <= 64);

CREATE INDEX IF NOT EXISTS idx_project_inquiries_created_at
  ON public.project_inquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_project_inquiries_email_created_at
  ON public.project_inquiries (lower(btrim(email)), created_at DESC);

CREATE INDEX IF NOT EXISTS idx_project_inquiries_ip_hash_created_at
  ON public.project_inquiries (ip_hash, created_at DESC)
  WHERE ip_hash IS NOT NULL;

CREATE OR REPLACE FUNCTION public.guard_project_inquiry_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_hour_count integer;
  v_day_count integer;
  v_ip_hour_count integer;
  v_email_hour_count integer;
BEGIN
  -- Normalize input fields and enforce server timestamp
  NEW.name := btrim(NEW.name);
  NEW.email := lower(btrim(NEW.email));
  NEW.company := NULLIF(btrim(COALESCE(NEW.company, '')), '');
  NEW.brief := btrim(NEW.brief);
  NEW.source := COALESCE(NULLIF(btrim(NEW.source), ''), 'portfolio');
  NEW.ip_hash := NULLIF(btrim(COALESCE(NEW.ip_hash, '')), '');
  NEW.created_at := now();

  -- Global circuit breaker (DDoS / storage flood protection)
  SELECT count(*) INTO v_hour_count
  FROM public.project_inquiries
  WHERE created_at > now() - interval '1 hour';

  IF v_hour_count >= 20 THEN
    RAISE EXCEPTION 'RATE_LIMIT_GLOBAL: Too many inquiries recently.'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT count(*) INTO v_day_count
  FROM public.project_inquiries
  WHERE created_at > now() - interval '24 hours';

  IF v_day_count >= 100 THEN
    RAISE EXCEPTION 'RATE_LIMIT_GLOBAL: Daily inquiry limit reached.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Persistent per-IP-hash rate limit (max 5 inquiries/hour)
  IF NEW.ip_hash IS NOT NULL THEN
    SELECT count(*) INTO v_ip_hour_count
    FROM public.project_inquiries
    WHERE ip_hash = NEW.ip_hash
      AND created_at > now() - interval '1 hour';

    IF v_ip_hour_count >= 5 THEN
      RAISE EXCEPTION 'RATE_LIMIT_IP: Too many submissions from this network.'
        USING ERRCODE = 'P0001';
    END IF;
  END IF;

  -- Per-email rate limit (max 3 inquiries/hour)
  SELECT count(*) INTO v_email_hour_count
  FROM public.project_inquiries
  WHERE lower(btrim(email)) = NEW.email
    AND created_at > now() - interval '1 hour';

  IF v_email_hour_count >= 3 THEN
    RAISE EXCEPTION 'RATE_LIMIT_EMAIL: Too many submissions from this email.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Duplicate guard (same email + brief within 10 minutes)
  IF EXISTS (
    SELECT 1
    FROM public.project_inquiries
    WHERE lower(btrim(email)) = NEW.email
      AND brief = NEW.brief
      AND created_at > now() - interval '10 minutes'
  ) THEN
    RAISE EXCEPTION 'DUPLICATE_INQUIRY: Duplicate inquiry submitted.'
      USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_project_inquiry_insert() FROM PUBLIC;

DROP TRIGGER IF EXISTS trg_guard_project_inquiry_insert
  ON public.project_inquiries;

CREATE TRIGGER trg_guard_project_inquiry_insert
  BEFORE INSERT ON public.project_inquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_project_inquiry_insert();

-- Enable RLS and enforce INSERT-only privileges for public roles
ALTER TABLE public.project_inquiries ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.project_inquiries FROM anon, authenticated;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT INSERT (name, email, company, brief, language, source, ip_hash)
  ON TABLE public.project_inquiries
  TO anon, authenticated;

DROP POLICY IF EXISTS "allow_public_inquiry_insert"
  ON public.project_inquiries;

CREATE POLICY "allow_public_inquiry_insert"
  ON public.project_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);
