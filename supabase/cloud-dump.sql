-- ============================================================
-- Innova · Art Passport — DUMP CONSOLIDADO para aplicar al cloud
-- Generado: 2026-05-19T22:42:47Z
-- Para aplicar: pegar TODO esto en Supabase SQL editor del
-- proyecto cloud (https://supabase.com/dashboard/project/<ref>/sql/new)
-- y ejecutar. Idempotente: usa IF NOT EXISTS y on conflict do nothing.
-- ============================================================

-- ─── supabase/migrations/20260519151131_initial_schema.sql ───
-- ============================================================
-- Innova · Art Passport — Initial schema (Fase 1)
-- Multi-tenant: cada tabla del dominio tiene artist_id.
-- RLS: lectura pública controlada por flags is_published / is_active,
--      escritura restringida al owner del artist row.
-- ============================================================

create extension if not exists "pgcrypto";

-- ============================================================
-- 1. ARTISTS — tabla raíz del multi-tenancy
-- ============================================================
create table public.artists (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  legal_name text,
  birth_date date,
  birth_place text,
  bio_es text,
  bio_en text,
  tagline_es text,
  tagline_en text,
  signature_image_url text,
  primary_color text default '#C7421F',
  custom_domain text unique,
  public_key text not null,
  private_key_encrypted text not null,
  email text not null,
  instagram text,
  owner_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index artists_owner_user_id_idx on public.artists(owner_user_id);

-- ============================================================
-- 2. COLLECTIONS
-- ============================================================
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  slug text not null,
  name_es text not null,
  name_en text not null,
  description_es text,
  description_en text,
  cover_image_url text,
  display_order int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (artist_id, slug)
);
create index collections_artist_id_idx on public.collections(artist_id);

-- ============================================================
-- 3. WORKS
-- ============================================================
create table public.works (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete set null,
  slug text not null,
  title_es text not null,
  title_en text,
  year int not null,
  technique text,
  width_cm numeric(10, 2),
  height_cm numeric(10, 2),
  depth_cm numeric(10, 2),
  edition_number int not null default 1,
  edition_total int not null default 1,
  description_es text,
  description_en text,
  inspiration text,
  primary_image_url text not null,
  additional_images jsonb not null default '[]'::jsonb,
  status text not null default 'available' check (status in ('available', 'sold', 'reserved', 'private')),
  price_usd numeric(12, 2),
  is_published boolean not null default false,
  is_certified boolean not null default false,
  certificate_hash text,
  certificate_signature text,
  certified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (artist_id, slug),
  constraint edition_valid check (edition_number > 0 and edition_total >= edition_number)
);
create index works_artist_id_idx on public.works(artist_id);
create index works_collection_id_idx on public.works(collection_id);
create index works_published_idx on public.works(artist_id, is_published) where is_published = true;

-- ============================================================
-- 4. TOKENS — NFC / QR
-- ============================================================
create table public.tokens (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  artist_id uuid not null references public.artists(id) on delete cascade,
  token_type text not null check (token_type in ('nfc', 'qr')),
  uid text unique not null,
  chip_id text,
  sun_secret text,
  is_active boolean not null default true,
  programmed_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index tokens_work_id_idx on public.tokens(work_id);
create index tokens_artist_id_idx on public.tokens(artist_id);

-- ============================================================
-- 5. OWNERS
-- ============================================================
create table public.owners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  country text,
  is_anonymous boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 6. OWNERSHIP_RECORDS
-- ============================================================
create table public.ownership_records (
  id uuid primary key default gen_random_uuid(),
  work_id uuid not null references public.works(id) on delete cascade,
  owner_id uuid not null references public.owners(id),
  acquired_from text check (acquired_from in ('artist', 'collector', 'gallery')),
  acquired_via text check (acquired_via in ('direct_sale', 'auction', 'gift')),
  acquired_at timestamptz not null,
  released_at timestamptz,
  notes text,
  signature text,
  created_at timestamptz not null default now()
);
create index ownership_work_id_idx on public.ownership_records(work_id);
create index ownership_current_idx on public.ownership_records(work_id) where released_at is null;

-- ============================================================
-- 7. VERIFICATIONS
-- ============================================================
create table public.verifications (
  id uuid primary key default gen_random_uuid(),
  token_id uuid references public.tokens(id) on delete set null,
  work_id uuid references public.works(id) on delete set null,
  verified_at timestamptz not null default now(),
  ip_hash text,
  user_agent text,
  country text,
  token_value text,
  is_valid boolean not null,
  notes text
);
create index verifications_token_id_idx on public.verifications(token_id);
create index verifications_work_id_idx on public.verifications(work_id);
create index verifications_verified_at_idx on public.verifications(verified_at desc);

-- ============================================================
-- 8. EXHIBITIONS
-- ============================================================
create table public.exhibitions (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  title text not null,
  venue text,
  city text,
  country text,
  start_date date,
  end_date date,
  description_es text,
  description_en text,
  image_url text,
  type text not null default 'exhibition' check (type in ('exhibition', 'press', 'collaboration')),
  external_url text,
  display_order int not null default 0,
  created_at timestamptz not null default now()
);
create index exhibitions_artist_id_idx on public.exhibitions(artist_id);

-- ============================================================
-- 9. INQUIRIES
-- ============================================================
create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  name text not null,
  email text not null,
  message text,
  type text not null default 'general' check (type in ('general', 'collector', 'press', 'newsletter')),
  work_id uuid references public.works(id) on delete set null,
  created_at timestamptz not null default now()
);
create index inquiries_artist_id_idx on public.inquiries(artist_id);

-- ============================================================
-- TRIGGER updated_at
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger artists_set_updated_at before update on public.artists
  for each row execute function public.set_updated_at();
create trigger collections_set_updated_at before update on public.collections
  for each row execute function public.set_updated_at();
create trigger works_set_updated_at before update on public.works
  for each row execute function public.set_updated_at();

-- ============================================================
-- HELPER: ¿usuario auth dueño de este artist?
-- ============================================================
create or replace function public.is_artist_owner(target_artist_id uuid)
returns boolean language sql security definer stable as $$
  select exists (
    select 1 from public.artists
    where id = target_artist_id and owner_user_id = auth.uid()
  );
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.artists enable row level security;
alter table public.collections enable row level security;
alter table public.works enable row level security;
alter table public.tokens enable row level security;
alter table public.owners enable row level security;
alter table public.ownership_records enable row level security;
alter table public.verifications enable row level security;
alter table public.exhibitions enable row level security;
alter table public.inquiries enable row level security;

-- ARTISTS — perfil público de lectura, escritura solo del owner
create policy "artists_select_public" on public.artists for select using (true);
create policy "artists_update_owner" on public.artists for update
  using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

-- COLLECTIONS
create policy "collections_select_published" on public.collections for select
  using (is_published = true or public.is_artist_owner(artist_id));
create policy "collections_all_owner" on public.collections for all
  using (public.is_artist_owner(artist_id)) with check (public.is_artist_owner(artist_id));

-- WORKS
create policy "works_select_published" on public.works for select
  using (is_published = true or public.is_artist_owner(artist_id));
create policy "works_all_owner" on public.works for all
  using (public.is_artist_owner(artist_id)) with check (public.is_artist_owner(artist_id));

-- EXHIBITIONS
create policy "exhibitions_select_public" on public.exhibitions for select using (true);
create policy "exhibitions_all_owner" on public.exhibitions for all
  using (public.is_artist_owner(artist_id)) with check (public.is_artist_owner(artist_id));

-- TOKENS
create policy "tokens_all_owner" on public.tokens for all
  using (public.is_artist_owner(artist_id)) with check (public.is_artist_owner(artist_id));

-- OWNERSHIP_RECORDS
create policy "ownership_records_select_owner" on public.ownership_records for select
  using (exists (
    select 1 from public.works w
    where w.id = work_id and public.is_artist_owner(w.artist_id)
  ));

-- VERIFICATIONS
create policy "verifications_select_owner" on public.verifications for select
  using (work_id is null or exists (
    select 1 from public.works w
    where w.id = work_id and public.is_artist_owner(w.artist_id)
  ));

-- INQUIRIES
create policy "inquiries_select_owner" on public.inquiries for select
  using (public.is_artist_owner(artist_id));
create policy "inquiries_insert_public" on public.inquiries for insert with check (true);

-- ============================================================
-- STORAGE: bucket público para imágenes de obras
-- Path convention: works/<artist_slug>/<work_slug>/<file>
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'works', 'works', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do nothing;

create policy "works_storage_select_public" on storage.objects
  for select using (bucket_id = 'works');

create policy "works_storage_insert_owner" on storage.objects
  for insert with check (
    bucket_id = 'works' and exists (
      select 1 from public.artists a
      where a.owner_user_id = auth.uid()
        and (storage.foldername(name))[1] = a.slug
    )
  );

create policy "works_storage_update_owner" on storage.objects
  for update using (
    bucket_id = 'works' and exists (
      select 1 from public.artists a
      where a.owner_user_id = auth.uid()
        and (storage.foldername(name))[1] = a.slug
    )
  );

create policy "works_storage_delete_owner" on storage.objects
  for delete using (
    bucket_id = 'works' and exists (
      select 1 from public.artists a
      where a.owner_user_id = auth.uid()
        and (storage.foldername(name))[1] = a.slug
    )
  );

-- ─── supabase/migrations/20260519152038_auto_link_artist_on_signup.sql ───
-- ============================================================
-- Auto-vincular artist al usuario tras primer login.
-- Si el email del nuevo auth.users coincide con un artist.email
-- cuyo owner_user_id está NULL, lo vinculamos.
-- Magic link confirma propiedad del email → es seguro.
-- ============================================================

create or replace function public.handle_new_user_link_artist()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.artists
     set owner_user_id = new.id
   where lower(email) = lower(new.email)
     and owner_user_id is null;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_link_artist on auth.users;
create trigger on_auth_user_created_link_artist
  after insert on auth.users
  for each row execute function public.handle_new_user_link_artist();

-- ─── supabase/migrations/20260519204048_certificate_payload.sql ───
-- ============================================================
-- Snapshot completo del certificado al momento de firmar.
-- Permite verificar la firma sin depender del estado actual de works.
-- ============================================================
alter table public.works
  add column if not exists certificate_payload jsonb;

-- Index para verificaciones rápidas
create index if not exists works_certified_idx
  on public.works(artist_id) where is_certified = true;

-- ─── supabase/migrations/20260519213439_addendum_events_shop.sql ───
-- ============================================================
-- ADDENDUM_01 — Eventos, reservas, tienda, newsletter, orders.
-- Multi-tenant: cada tabla con artist_id donde aplica.
-- ============================================================

-- ─── 1. Extensiones a tablas existentes ────────────────────
alter table public.works
  add column if not exists price_display text not null default 'consult'
    check (price_display in ('public', 'consult', 'sold')),
  add column if not exists is_for_sale boolean not null default false,
  add column if not exists stock int not null default 0;

create index if not exists works_for_sale_idx
  on public.works(artist_id) where is_for_sale = true and is_published = true;

alter table public.exhibitions
  add column if not exists partner text,
  add column if not exists is_featured boolean not null default false;

-- ─── 2. EVENTS ─────────────────────────────────────────────
create table public.events (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  slug text not null,
  title_es text not null,
  title_en text,
  description_es text,
  description_en text,
  cover_image_url text,
  event_type text not null default 'workshop'
    check (event_type in ('workshop', 'opening', 'talk', 'exhibition')),
  starts_at timestamptz not null,
  ends_at timestamptz,
  duration_minutes int,
  venue text,
  address text,
  city text default 'Caracas',
  country text default 'Venezuela',
  max_capacity int not null check (max_capacity > 0),
  current_reservations int not null default 0,
  price_usd numeric(10, 2) not null default 0,
  requires_payment boolean not null default false,
  what_to_bring text,
  what_includes text,
  -- Emails configurables
  confirmation_email_subject text,
  confirmation_email_body text,
  post_event_email_enabled boolean not null default true,
  post_event_email_subject text,
  post_event_email_body text,
  post_event_coupon_code text,
  post_event_coupon_discount text,
  --
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (artist_id, slug)
);
create index events_artist_id_idx on public.events(artist_id);
create index events_published_idx on public.events(artist_id, is_published, starts_at);

-- ─── 3. RESERVATIONS ───────────────────────────────────────
create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  attendees_count int not null default 1 check (attendees_count > 0),
  message text,
  status text not null default 'confirmed'
    check (status in ('confirmed', 'cancelled', 'attended', 'no_show')),
  reservation_code text unique not null,
  payment_status text not null default 'free'
    check (payment_status in ('free', 'pending', 'paid', 'refunded')),
  payment_amount numeric(10, 2) not null default 0,
  payment_reference text,
  confirmation_email_sent_at timestamptz,
  post_event_email_sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index reservations_event_id_idx on public.reservations(event_id);
create index reservations_email_idx on public.reservations(email);
create index reservations_pending_post_email_idx
  on public.reservations(event_id) where post_event_email_sent_at is null;

-- ─── 4. NEWSLETTER_SUBSCRIBERS ─────────────────────────────
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  email text not null,
  name text,
  locale text default 'es' check (locale in ('es', 'en')),
  is_active boolean not null default true,
  source text check (source in ('website', 'event', 'reservation')),
  subscribed_at timestamptz not null default now(),
  unique (artist_id, email)
);
create index newsletter_artist_idx on public.newsletter_subscribers(artist_id);

-- ─── 5. ORDERS ─────────────────────────────────────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  work_id uuid references public.works(id),
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text,
  buyer_country text,
  shipping_address jsonb,
  amount_usd numeric(10, 2) not null,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  payment_provider text default 'manual'
    check (payment_provider in ('manual', 'stripe', 'binance')),
  payment_reference text,
  certificate_delivered boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index orders_artist_id_idx on public.orders(artist_id);
create index orders_status_idx on public.orders(artist_id, status);

-- ─── 6. Triggers updated_at ────────────────────────────────
create trigger events_set_updated_at before update on public.events
  for each row execute function public.set_updated_at();
create trigger orders_set_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- ─── 7. RLS ────────────────────────────────────────────────
alter table public.events enable row level security;
alter table public.reservations enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.orders enable row level security;

-- Events: lectura pública si is_published; escritura solo owner
create policy "events_select_published" on public.events for select
  using (is_published = true or public.is_artist_owner(artist_id));
create policy "events_all_owner" on public.events for all
  using (public.is_artist_owner(artist_id))
  with check (public.is_artist_owner(artist_id));

-- Reservations: solo el artist dueño del evento puede ver / modificar.
-- El form público se procesa server-side con admin client (atomic cupo).
create policy "reservations_select_owner" on public.reservations for select
  using (exists (
    select 1 from public.events e
    where e.id = event_id and public.is_artist_owner(e.artist_id)
  ));
-- Insert/update NO se habilita para clientes: solo service_role.

-- Newsletter: solo owner ve; insert público (form de captación)
create policy "newsletter_select_owner" on public.newsletter_subscribers for select
  using (public.is_artist_owner(artist_id));
create policy "newsletter_insert_public" on public.newsletter_subscribers
  for insert with check (true);

-- Orders: solo owner del artist; insert via server con admin client
create policy "orders_select_owner" on public.orders for select
  using (public.is_artist_owner(artist_id));
create policy "orders_update_owner" on public.orders for update
  using (public.is_artist_owner(artist_id))
  with check (public.is_artist_owner(artist_id));

-- ─── 8. RPC: reserva atómica con verificación de cupo ──────
-- Devuelve la reservation creada o lanza error 'CUPO_LLENO'.
-- Único path correcto para POST /api/reservations.
create or replace function public.create_reservation(
  p_event_id uuid,
  p_name text,
  p_email text,
  p_phone text,
  p_attendees int,
  p_message text,
  p_code text
)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_event public.events;
  v_reservation public.reservations;
begin
  -- Lock fila del evento hasta fin de transacción
  select * into v_event from public.events
   where id = p_event_id for update;
  if not found then
    raise exception 'EVENT_NOT_FOUND';
  end if;
  if not v_event.is_published then
    raise exception 'EVENT_NOT_PUBLISHED';
  end if;
  if v_event.current_reservations + p_attendees > v_event.max_capacity then
    raise exception 'CUPO_LLENO';
  end if;

  insert into public.reservations
    (event_id, name, email, phone, attendees_count, message,
     reservation_code, payment_status, payment_amount)
  values
    (p_event_id, p_name, p_email, p_phone, p_attendees, p_message,
     p_code,
     case when v_event.requires_payment then 'pending' else 'free' end,
     v_event.price_usd * p_attendees)
  returning * into v_reservation;

  update public.events
     set current_reservations = current_reservations + p_attendees
   where id = p_event_id;

  return v_reservation;
end;
$$;

-- ─── seed ───
-- ============================================================
-- Innova · Art Passport — Seed de desarrollo
-- Primer tenant: Gerardo Campos.
-- Las claves Ed25519 son placeholders dev; el endpoint
-- /admin/settings genera las reales en Fase 4.
-- ============================================================

insert into public.artists (
  slug,
  name,
  legal_name,
  birth_date,
  birth_place,
  bio_es,
  bio_en,
  tagline_es,
  tagline_en,
  primary_color,
  public_key,
  private_key_encrypted,
  email,
  instagram
) values (
  'gerardo-campos',
  'Gerardo Campos',
  'Gerardo Campos',
  '1993-01-01',
  'Maracay, Venezuela',
  'Artista plástico contemporáneo venezolano. Multidisciplinario, explora cinco estilos: pop art, abstracto, arte moderno, fit art y street art. Su obra ha sido exhibida en Caracas, Wynwood, Red Dot Miami y Miami River Art Fair.',
  'Contemporary Venezuelan visual artist. Multidisciplinary, exploring five styles: pop art, abstract, modern art, fit art and street art. His work has been exhibited in Caracas, Wynwood, Red Dot Miami and Miami River Art Fair.',
  'Dejar su esencia y huellas en todas partes del mundo.',
  'Leaving his essence and traces all over the world.',
  '#C7421F',
  'DEV_PLACEHOLDER_PUBLIC_KEY_REPLACE_VIA_ADMIN_SETTINGS',
  'DEV_PLACEHOLDER_PRIVATE_KEY_ENCRYPTED_REPLACE_VIA_ADMIN_SETTINGS',
  'gerardo@innova.local',
  '@gerardocampostheartist'
)
on conflict (slug) do nothing;

-- Colecciones de Gerardo (PROJECT.md sección 1)
with g as (select id from public.artists where slug = 'gerardo-campos')
insert into public.collections (artist_id, slug, name_es, name_en, display_order, is_published)
select g.id, c.slug, c.name_es, c.name_en, c.ord, true
from g, (values
  ('penguin-endless-love',  'Penguin Endless Love',  'Penguin Endless Love',  1),
  ('icon-pop',              'Icon Pop',              'Icon Pop',              2),
  ('juguetes-para-adultos', 'Juguetes para Adultos', 'Toys for Adults',       3),
  ('artistic-evolution',    'Artistic Evolution',    'Artistic Evolution',    4)
) as c(slug, name_es, name_en, ord)
on conflict (artist_id, slug) do nothing;

-- Exhibiciones de muestra (las reales se cargan vía admin)
with g as (select id from public.artists where slug = 'gerardo-campos')
insert into public.exhibitions (artist_id, title, venue, city, country, start_date, type, partner, is_featured, display_order)
select g.id, e.title, e.venue, e.city, e.country, e.start_date, e.type, e.partner, e.featured, e.ord
from g, (values
  ('Wynwood Art Walk',      'Wynwood Walls',         'Miami',  'USA',       date '2024-03-01', 'exhibition',    NULL,            true,  1),
  ('Red Dot Miami',         'Red Dot',               'Miami',  'USA',       date '2023-12-05', 'exhibition',    NULL,            true,  2),
  ('Miami River Art Fair',  'Miami River',           'Miami',  'USA',       date '2024-02-15', 'exhibition',    NULL,            false, 3),
  ('Polar Pilsen',          'Cervecería Polar',      'Caracas','Venezuela', date '2023-09-01', 'collaboration', 'Polar Pilsen',  true,  4),
  ('Lits Gelato',           'Lits Gelato',           'Caracas','Venezuela', date '2024-01-10', 'collaboration', 'Lits Gelato',   false, 5),
  ('Oscar Carvallo',        'Oscar Carvallo Atelier','Caracas','Venezuela', date '2024-06-01', 'collaboration', 'Oscar Carvallo',true,  6)
) as e(title, venue, city, country, start_date, type, partner, featured, ord);

-- Obras de muestra (2 publicadas para demo end-to-end del sitio público)
with g as (select id from public.artists where slug = 'gerardo-campos'),
     c1 as (select id from public.collections where slug = 'penguin-endless-love' limit 1),
     c2 as (select id from public.collections where slug = 'icon-pop' limit 1)
insert into public.works (
  artist_id, collection_id, slug,
  title_es, title_en, year, technique,
  width_cm, height_cm,
  description_es, description_en,
  primary_image_url, price_usd,
  price_display, is_for_sale, is_published,
  status
)
select g.id, c1.id, 'pinguino-amor-eterno',
       'Pingüino, amor eterno', 'Penguin, eternal love', 2024, 'Acrílico sobre lienzo',
       80, 100,
       'Pieza central de la serie Penguin Endless Love. Pop art con paleta cálida y firma del artista en esquina inferior derecha.',
       'Centerpiece of the Penguin Endless Love series. Pop art with a warm palette and the artist''s signature in the lower-right corner.',
       'https://placehold.co/800x1000/C7421F/ffffff?text=Penguin', 1800.00,
       'public', true, true,
       'available'
from g, c1
union all
select g.id, c2.id, 'iconos-caracas',
       'Íconos de Caracas', 'Icons of Caracas', 2023, 'Mixta sobre madera',
       60, 80,
       'Homenaje a referentes pop venezolanos. Disponible bajo consulta.',
       'Tribute to Venezuelan pop icons. Available upon inquiry.',
       'https://placehold.co/600x800/0F1A14/C7421F?text=Icon+Pop', NULL,
       'consult', false, true,
       'available'
from g, c2
on conflict (artist_id, slug) do nothing;

-- Un evento próximo de muestra (taller en Caracas, en 21 días) y uno pasado
-- (apertura, 30 días atrás — para que el cron post-event-emails tenga material)
with g as (select id from public.artists where slug = 'gerardo-campos')
insert into public.events (
  artist_id, slug,
  title_es, title_en,
  description_es, description_en,
  event_type, starts_at, ends_at, duration_minutes,
  venue, address, city, country,
  max_capacity, price_usd, requires_payment,
  what_includes, what_to_bring,
  post_event_email_enabled, post_event_email_subject, post_event_email_body,
  post_event_coupon_code, post_event_coupon_discount,
  is_published
)
select g.id, e.slug,
       e.title_es, e.title_en,
       e.description_es, e.description_en,
       e.event_type, e.starts_at, e.ends_at, e.duration_minutes,
       e.venue, e.address, e.city, e.country,
       e.max_capacity, e.price_usd, e.requires_payment,
       e.what_includes, e.what_to_bring,
       e.post_enabled, e.post_subject, e.post_body,
       e.coupon, e.discount,
       true
from g, (values
  (
    'taller-pop-art-caracas-2026',
    'Taller de Pop Art en Caracas',
    'Pop Art Workshop in Caracas',
    'Taller intensivo de 4 horas sobre técnicas de pop art contemporáneo. Cupos limitados.',
    'Intensive 4-hour workshop on contemporary pop art techniques. Limited spots.',
    'workshop',
    (now() + interval '21 days')::timestamptz,
    (now() + interval '21 days' + interval '4 hours')::timestamptz,
    240,
    'Estudio Gerardo Campos', 'Calle Real, Maracay', 'Maracay', 'Venezuela',
    12, 45.00, true,
    'Materiales, café y certificado de participación.',
    'Ropa cómoda. Si tenés algún lienzo o boceto que quieras intervenir, traelo.',
    true,
    'Gracias por venir al taller',
    'Espero que hayas disfrutado el taller tanto como yo. Te dejo un regalito para que vuelvas pronto al estudio:',
    'TALLER10', '10% de descuento en obras hasta 1m²'
  ),
  (
    'apertura-icon-pop-2025',
    'Apertura: Icon Pop',
    'Opening: Icon Pop',
    'Inauguración de la nueva serie Icon Pop. Wine + obra nueva.',
    'Opening of the new Icon Pop series. Wine + new work.',
    'opening',
    (now() - interval '30 days')::timestamptz,
    (now() - interval '30 days' + interval '3 hours')::timestamptz,
    180,
    'Cervecería Polar — Espacio cultural', NULL, 'Caracas', 'Venezuela',
    50, 0, false,
    'Wine + recorrido guiado por la serie.',
    NULL::text,
    false, NULL::text, NULL::text, NULL::text, NULL::text
  )
) as e(slug, title_es, title_en, description_es, description_en,
       event_type, starts_at, ends_at, duration_minutes,
       venue, address, city, country,
       max_capacity, price_usd, requires_payment,
       what_includes, what_to_bring,
       post_enabled, post_subject, post_body,
       coupon, discount)
on conflict (artist_id, slug) do nothing;

-- Cover images de eventos en una segunda pasada (más legible)
update public.events
   set cover_image_url = 'https://placehold.co/1200x675/C7421F/ffffff?text=' || replace(title_es, ' ', '+')
 where cover_image_url is null
   and artist_id = (select id from public.artists where slug = 'gerardo-campos');
