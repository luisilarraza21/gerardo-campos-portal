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
