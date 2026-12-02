-- ID de Registro del certificado (ej. "GCE-2026-001"): número global secuencial,
-- formateado en la app como GCE-<año de certified_at>-<registry_seq con padding a 3>.
-- No reinicia por año (más simple, sin condiciones de carrera); solo se muestra
-- para obras con is_certified = true.
alter table public.works add column registry_seq bigserial;
