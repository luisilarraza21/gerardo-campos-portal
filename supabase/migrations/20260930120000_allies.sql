-- ============================================================
-- Círculo de Aliados Comerciales — página privada por invitación.
--
-- allies: un aliado = una invitación. El acceso es por link con token
--   largo e impredecible (/aliados/<token>), revocable (is_active) y
--   regenerable. commission_pct por aliado: el estándar es 15%, pero la
--   excepción (acordada en persona) queda registrada en su fila.
-- ally_requests: solicitudes de "paquete gráfico" (catálogo impreso,
--   stickers, merch) que hace el aliado desde su página.
--
-- Sin policies públicas: todo el acceso público pasa por el servidor
-- con service_role (que valida el token). Solo el dueño del artista
-- puede leer/escribir vía RLS.
-- ============================================================

create table public.allies (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  name text not null,
  contact text,
  notes text,
  token text not null unique,
  commission_pct numeric(5, 2) not null default 15
    check (commission_pct >= 0 and commission_pct <= 100),
  is_active boolean not null default true,
  last_seen_at timestamptz,
  visit_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index allies_artist_id_idx on public.allies(artist_id);

create trigger allies_set_updated_at before update on public.allies
  for each row execute function public.set_updated_at();

create table public.ally_requests (
  id uuid primary key default gen_random_uuid(),
  ally_id uuid not null references public.allies(id) on delete cascade,
  artist_id uuid not null references public.artists(id) on delete cascade,
  items text[] not null check (cardinality(items) > 0),
  shipping_address text not null,
  contact_phone text,
  notes text,
  status text not null default 'pending'
    check (status in ('pending', 'sent', 'cancelled')),
  created_at timestamptz not null default now()
);
create index ally_requests_artist_id_idx on public.ally_requests(artist_id, created_at desc);
create index ally_requests_ally_id_idx on public.ally_requests(ally_id, created_at desc);

alter table public.allies enable row level security;
alter table public.ally_requests enable row level security;

create policy "allies_all_owner" on public.allies for all
  using (public.is_artist_owner(artist_id))
  with check (public.is_artist_owner(artist_id));

create policy "ally_requests_all_owner" on public.ally_requests for all
  using (public.is_artist_owner(artist_id))
  with check (public.is_artist_owner(artist_id));
