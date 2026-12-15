-- ============================================================
-- Diario de Instagram — llave de acceso renovable.
--
-- La llave de larga duración de Instagram caduca a los 60 días. El cron
-- /api/cron/instagram-refresh la renueva y guarda la nueva acá, porque una
-- variable de entorno de Vercel no se puede reescribir desde la app.
--
-- La primera llave puede venir de INSTAGRAM_ACCESS_TOKEN (Vercel); desde la
-- primera renovación manda la fila de esta tabla.
--
-- Sin policies: ni el público ni el dueño la leen desde el navegador.
-- Solo service_role (servidor).
-- ============================================================

create table public.instagram_credentials (
  artist_id uuid primary key references public.artists(id) on delete cascade,
  access_token text not null,
  expires_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.instagram_credentials enable row level security;
