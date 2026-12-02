-- =====================================================================
-- Migration: Experiences + Availability + Bookings (modelo Calendly)
-- Fecha: 2026-05-26
-- Reemplaza el modelo "events fecha-fija + reservations" por
-- "experiencias (templates) + disponibilidad recurrente + bookings".
-- =====================================================================

-- 1. EXPERIENCES — Templates de experiencias que el artista ofrece
--    Cada experiencia es un tipo (ej. "Pintar con el artista", "Tour atelier").
CREATE TABLE IF NOT EXISTS public.experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  slug text NOT NULL,
  title_es text NOT NULL,
  title_en text,
  description_es text,
  description_en text,
  cover_image_url text,
  duration_minutes integer NOT NULL DEFAULT 60 CHECK (duration_minutes > 0),
  price_usd numeric(10,2) NOT NULL DEFAULT 0 CHECK (price_usd >= 0),
  max_capacity_per_slot integer NOT NULL DEFAULT 1 CHECK (max_capacity_per_slot > 0),
  requires_payment boolean NOT NULL DEFAULT false,
  what_includes text,
  what_to_bring text,
  -- Color para los dots del calendario: terracotta|ochre|sage|violet
  color text NOT NULL DEFAULT 'terracotta' CHECK (color IN ('terracotta','ochre','sage','violet')),
  is_published boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  -- Cuánto antes (en minutos) hay que reservar (default: 24h)
  min_notice_minutes integer NOT NULL DEFAULT 1440 CHECK (min_notice_minutes >= 0),
  -- Hasta cuánto en el futuro se puede reservar (default: 60 días)
  max_advance_days integer NOT NULL DEFAULT 60 CHECK (max_advance_days > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (artist_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_experiences_artist ON public.experiences (artist_id, is_published, sort_order);

-- 2. AVAILABILITY_RULES — Horario semanal recurrente del artista
--    Una fila por (artista, día de semana, rango horario). Pueden haber
--    varios rangos en un mismo día (ej. 10-13 y 15-19).
CREATE TABLE IF NOT EXISTS public.availability_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  -- 0=domingo, 1=lunes, ..., 6=sábado (ISO: igual a JS Date.getDay())
  weekday smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time time NOT NULL,
  end_time time NOT NULL,
  timezone text NOT NULL DEFAULT 'America/Caracas',
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (start_time < end_time)
);

CREATE INDEX IF NOT EXISTS idx_availability_rules_artist ON public.availability_rules (artist_id, weekday);

-- 3. AVAILABILITY_BLOCKS — Bloqueos puntuales (vacaciones, días tomados)
CREATE TABLE IF NOT EXISTS public.availability_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (starts_at < ends_at)
);

CREATE INDEX IF NOT EXISTS idx_availability_blocks_artist ON public.availability_blocks (artist_id, starts_at, ends_at);

-- 4. BOOKINGS — Reservas concretas (visitante reserva una experiencia
--    en un datetime específico).
CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id uuid NOT NULL REFERENCES public.artists(id) ON DELETE CASCADE,
  experience_id uuid NOT NULL REFERENCES public.experiences(id) ON DELETE RESTRICT,
  code text NOT NULL UNIQUE,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes > 0),
  attendees integer NOT NULL DEFAULT 1 CHECK (attendees > 0),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  message text,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled')),
  price_total_usd numeric(10,2) NOT NULL DEFAULT 0,
  payment_status text NOT NULL DEFAULT 'na' CHECK (payment_status IN ('na','pending','paid')),
  confirmation_email_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);

CREATE INDEX IF NOT EXISTS idx_bookings_artist_starts ON public.bookings (artist_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_bookings_experience_starts ON public.bookings (experience_id, starts_at);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings (artist_id, status, starts_at);

-- 5. RLS POLICIES

ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.availability_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- experiences: público lee publicadas; owner gestiona
DROP POLICY IF EXISTS experiences_public_read ON public.experiences;
CREATE POLICY experiences_public_read ON public.experiences
  FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS experiences_owner_all ON public.experiences;
CREATE POLICY experiences_owner_all ON public.experiences
  FOR ALL TO authenticated
  USING (public.is_artist_owner(artist_id))
  WITH CHECK (public.is_artist_owner(artist_id));

-- availability_rules: público lee (para computar slots); owner gestiona
DROP POLICY IF EXISTS availability_rules_public_read ON public.availability_rules;
CREATE POLICY availability_rules_public_read ON public.availability_rules
  FOR SELECT USING (true);

DROP POLICY IF EXISTS availability_rules_owner_all ON public.availability_rules;
CREATE POLICY availability_rules_owner_all ON public.availability_rules
  FOR ALL TO authenticated
  USING (public.is_artist_owner(artist_id))
  WITH CHECK (public.is_artist_owner(artist_id));

-- availability_blocks: público lee (para computar slots); owner gestiona
DROP POLICY IF EXISTS availability_blocks_public_read ON public.availability_blocks;
CREATE POLICY availability_blocks_public_read ON public.availability_blocks
  FOR SELECT USING (true);

DROP POLICY IF EXISTS availability_blocks_owner_all ON public.availability_blocks;
CREATE POLICY availability_blocks_owner_all ON public.availability_blocks
  FOR ALL TO authenticated
  USING (public.is_artist_owner(artist_id))
  WITH CHECK (public.is_artist_owner(artist_id));

-- bookings: público NO lee (privacidad); owner ve todas suyas
DROP POLICY IF EXISTS bookings_owner_read ON public.bookings;
CREATE POLICY bookings_owner_read ON public.bookings
  FOR SELECT TO authenticated
  USING (public.is_artist_owner(artist_id));

DROP POLICY IF EXISTS bookings_owner_update ON public.bookings;
CREATE POLICY bookings_owner_update ON public.bookings
  FOR UPDATE TO authenticated
  USING (public.is_artist_owner(artist_id))
  WITH CHECK (public.is_artist_owner(artist_id));

-- Insert se hace SOLO vía RPC con service_role; no necesita policy para anon.

-- 6. RPC create_booking — Inserción atómica con check de capacidad y solape.
--    Usa SELECT FOR UPDATE para evitar race conditions.
CREATE OR REPLACE FUNCTION public.create_booking(
  p_experience_id uuid,
  p_starts_at timestamptz,
  p_attendees integer,
  p_name text,
  p_email text,
  p_phone text,
  p_message text,
  p_code text
)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_exp public.experiences%ROWTYPE;
  v_ends_at timestamptz;
  v_existing_attendees integer;
  v_block_count integer;
  v_booking public.bookings;
BEGIN
  -- 1. Cargar experiencia y lockear
  SELECT * INTO v_exp FROM public.experiences WHERE id = p_experience_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'EXPERIENCE_NOT_FOUND';
  END IF;
  IF NOT v_exp.is_published THEN
    RAISE EXCEPTION 'EXPERIENCE_NOT_PUBLISHED';
  END IF;

  -- 2. Validar attendees vs capacidad por slot
  IF p_attendees > v_exp.max_capacity_per_slot THEN
    RAISE EXCEPTION 'ATTENDEES_EXCEED_CAPACITY';
  END IF;

  v_ends_at := p_starts_at + (v_exp.duration_minutes || ' minutes')::interval;

  -- 3. Validar que no caiga dentro de un bloqueo
  SELECT count(*) INTO v_block_count
  FROM public.availability_blocks
  WHERE artist_id = v_exp.artist_id
    AND tstzrange(starts_at, ends_at, '[)') && tstzrange(p_starts_at, v_ends_at, '[)');
  IF v_block_count > 0 THEN
    RAISE EXCEPTION 'SLOT_BLOCKED';
  END IF;

  -- 4. Sumar asistentes ya reservados en slots que se solapan
  SELECT COALESCE(SUM(attendees), 0) INTO v_existing_attendees
  FROM public.bookings
  WHERE experience_id = p_experience_id
    AND status = 'confirmed'
    AND tstzrange(starts_at, ends_at, '[)') && tstzrange(p_starts_at, v_ends_at, '[)');

  IF v_existing_attendees + p_attendees > v_exp.max_capacity_per_slot THEN
    RAISE EXCEPTION 'SLOT_FULL';
  END IF;

  -- 5. Insertar
  INSERT INTO public.bookings (
    artist_id, experience_id, code,
    starts_at, ends_at, duration_minutes,
    attendees, name, email, phone, message,
    price_total_usd, payment_status, status
  ) VALUES (
    v_exp.artist_id, p_experience_id, p_code,
    p_starts_at, v_ends_at, v_exp.duration_minutes,
    p_attendees, p_name, p_email, NULLIF(p_phone, ''), NULLIF(p_message, ''),
    v_exp.price_usd * p_attendees,
    CASE WHEN v_exp.requires_payment THEN 'pending' ELSE 'na' END,
    'confirmed'
  )
  RETURNING * INTO v_booking;

  RETURN v_booking;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_booking TO service_role;

-- 7. SEED para Gerardo Campos (4 experiencias + horario Lun-Sáb 10-18h)
--    Se ejecuta solo si el artista existe y aún no hay experiencias suyas.
DO $$
DECLARE
  v_artist_id uuid;
  v_count integer;
BEGIN
  SELECT id INTO v_artist_id FROM public.artists WHERE slug = 'gerardo-campos' LIMIT 1;
  IF v_artist_id IS NULL THEN
    RAISE NOTICE 'Artist gerardo-campos no encontrado, salto seed.';
    RETURN;
  END IF;

  SELECT count(*) INTO v_count FROM public.experiences WHERE artist_id = v_artist_id;
  IF v_count > 0 THEN
    RAISE NOTICE 'Ya hay experiences para gerardo-campos, salto seed.';
    RETURN;
  END IF;

  -- 4 experiencias seed
  INSERT INTO public.experiences (
    artist_id, slug, title_es, title_en, description_es, description_en,
    duration_minutes, price_usd, max_capacity_per_slot, requires_payment,
    what_includes, what_to_bring, color, sort_order
  ) VALUES
  (v_artist_id, 'pintar-con-el-artista',
   'Pintar con el artista',
   'Paint with the artist',
   'Sesión privada en el atelier: pintamos juntos. Te llevas la obra que hicimos.',
   'Private atelier session: we paint together. You take home the piece we made.',
   180, 80, 1, true,
   'Materiales, café y la obra terminada.',
   'Ropa que puedas manchar.',
   'terracotta', 1),
  (v_artist_id, 'sesion-de-retrato',
   'Sesión de retrato',
   'Portrait session',
   'Gerardo te hace un retrato al óleo en 2 horas. Posás en el atelier mientras él trabaja.',
   'Gerardo paints your oil portrait in 2 hours. You pose at the atelier while he works.',
   120, 120, 1, true,
   'Sesión completa, marco simple, certificado de autenticidad.',
   'Nada — solo vos.',
   'violet', 2),
  (v_artist_id, 'tour-del-atelier',
   'Tour del atelier',
   'Atelier tour',
   'Recorrido guiado por el atelier de Gerardo: obras en proceso, técnicas, materiales.',
   'Guided tour of Gerardo''s atelier: works in progress, techniques, materials.',
   60, 25, 4, false,
   'Tour completo, café o vino.',
   'Curiosidad.',
   'sage', 3),
  (v_artist_id, 'taller-pop-art-grupal',
   'Taller pop art grupal',
   'Group pop art workshop',
   'Taller intensivo de técnicas de pop art contemporáneo. Cupos limitados a 12 personas.',
   'Intensive workshop on contemporary pop art techniques. Limited to 12 spots.',
   240, 45, 12, true,
   'Materiales, café y certificado de participación.',
   'Ropa cómoda. Si tenés algún lienzo o boceto que quieras intervenir, traelo.',
   'ochre', 4);

  -- Horario semanal: Lun-Sáb 10:00-18:00 (weekday: 1=lun, 6=sáb)
  INSERT INTO public.availability_rules (artist_id, weekday, start_time, end_time) VALUES
  (v_artist_id, 1, '10:00', '18:00'),
  (v_artist_id, 2, '10:00', '18:00'),
  (v_artist_id, 3, '10:00', '18:00'),
  (v_artist_id, 4, '10:00', '18:00'),
  (v_artist_id, 5, '10:00', '18:00'),
  (v_artist_id, 6, '10:00', '14:00');

  RAISE NOTICE 'Seed de experiences + availability_rules aplicado a gerardo-campos.';
END $$;
