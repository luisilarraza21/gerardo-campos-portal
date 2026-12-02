-- ============================================================
-- Snapshot completo del certificado al momento de firmar.
-- Permite verificar la firma sin depender del estado actual de works.
-- ============================================================
alter table public.works
  add column if not exists certificate_payload jsonb;

-- Index para verificaciones rápidas
create index if not exists works_certified_idx
  on public.works(artist_id) where is_certified = true;
