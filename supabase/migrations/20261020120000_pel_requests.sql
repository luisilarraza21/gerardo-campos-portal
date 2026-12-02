-- ============================================================
-- Penguin Endless Love — solicitudes del sitio embebido (/pel).
--
-- El formulario del configurador/merch ya no sale a FormSubmit: llega a
-- /api/pel/request, que valida y guarda acá (service_role). `payload` guarda
-- la solicitud completa tal cual la armó el configurador; name/email/
-- collection/piece se denormalizan para listar en /admin/penguin.
-- Sin policies públicas. Solo el dueño del artista lee/edita.
-- ============================================================

create table public.pel_requests (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  collection text,
  piece text,
  lang text,
  payload jsonb not null,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'archived')),
  created_at timestamptz not null default now()
);
create index pel_requests_artist_id_idx on public.pel_requests(artist_id, created_at desc);
create index pel_requests_email_idx on public.pel_requests(lower(email), created_at desc);

alter table public.pel_requests enable row level security;

create policy "pel_requests_all_owner" on public.pel_requests for all
  using (public.is_artist_owner(artist_id))
  with check (public.is_artist_owner(artist_id));
