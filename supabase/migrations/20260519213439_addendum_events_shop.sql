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
