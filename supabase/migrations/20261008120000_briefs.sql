-- ============================================================
-- Brief estratégico (REF GCE-BRIEF-01) — formulario para clientes del estudio.
--
-- Página pública NO listada (/brief): se comparte por link dentro de un PDF.
-- Cada envío es una fila; las respuestas completas viven en `answers` (jsonb,
-- claves = ids de lib/brief/questions.ts) y se denormalizan 4 campos para
-- poder listar/filtrar en el admin sin abrir el jsonb.
--
-- Sin policies públicas: el insert pasa por una server action con
-- service_role (que valida con Zod). Solo el dueño del artista lee/edita.
-- ============================================================

create table public.briefs (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.artists(id) on delete cascade,
  name text not null,
  brand text not null,
  email text not null,
  answers jsonb not null,
  status text not null default 'new'
    check (status in ('new', 'reviewed', 'archived')),
  created_at timestamptz not null default now()
);
create index briefs_artist_id_idx on public.briefs(artist_id, created_at desc);
create index briefs_email_idx on public.briefs(lower(email), created_at desc);

alter table public.briefs enable row level security;

create policy "briefs_all_owner" on public.briefs for all
  using (public.is_artist_owner(artist_id))
  with check (public.is_artist_owner(artist_id));
