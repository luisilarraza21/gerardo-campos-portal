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
