# Innova · Art Passport Platform

> Plataforma de marca personal + certificación digital de obras de arte para Gerardo Campos The Artist, diseñada desde el día uno como producto **multi-tenant** para vender después a otros artistas y galerías.

> ⚠️ **Este documento queda complementado por [`ADDENDUM_01.md`](./ADDENDUM_01.md)** (reenfoque comercial 2026-05-19: alcance reducido a $1.000 USD / 45-60 días + nuevas fases Eventos, Tienda y PWA). **En caso de conflicto, manda el addendum.** El addendum NO borra nada de lo ya construido.

---

## 1. Contexto del proyecto

### El cliente
- **Gerardo Campos** — artista plástico contemporáneo venezolano (Maracay, 1993).
- Multidisciplinario, 5 estilos (pop art, abstracto, arte moderno, fit art, street art).
- Colecciones: Penguin Endless Love, Icon Pop, Juguetes para Adultos, Artistic Evolution.
- Exhibiciones en Caracas, Wynwood (Miami), Red Dot Miami, Miami River Art Fair.
- Marcas con las que ha trabajado: Polar Pilsen, Lits Gelato, Oscar Carvallo.
- Tagline: *"Dejar su esencia y huellas en todas partes del mundo."*

### El alcance que se le vendió
1. **Sitio web de marca personal** bilingüe ES/EN (Caracas + Miami).
2. **Sistema de certificación digital** de obras (URL única por obra, certificado firmado).
3. **Panel admin** para que Gerardo gestione obras, ediciones y transferencias de propiedad.
4. Soporte para dos rutas de hardware:
   - **Plan A · NFC** — chip NTAG424 DNA con criptografía SUN (anti-clonado).
   - **Plan B · QR** — código QR sobre certificado físico premium con token rotativo.

### Decisión pendiente
Cuál de los dos planes elige Gerardo (NFC o QR). **Esta decisión no bloquea el desarrollo** porque el 95% del sistema es común para ambas rutas. Lo único que cambia es la capa de verificación del token al abrir la URL.

---

## 2. Stack técnico

| Capa | Tecnología | Justificación |
|---|---|---|
| Framework | **Next.js 16** (App Router) | SSR para SEO, ISR para páginas de certificado, edge runtime. Turbopack default en dev. |
| Lenguaje | **TypeScript** estricto | Maintainability, type safety en multi-tenant |
| Estilos | **Tailwind CSS 4** + shadcn/ui | Velocidad, sistema de diseño consistente |
| BD | **Supabase (PostgreSQL)** | Auth + Storage + Postgres en un solo proveedor, RLS para multi-tenancy |
| Auth | **Supabase Auth** | Magic links para artistas, sesiones JWT |
| Storage | **Supabase Storage** | Fotos de obras, imágenes de certificados |
| Hosting | **Vercel** | Deploy automático, edge functions, dominios |
| Internacionalización | **next-intl** | ES/EN sin overhead |
| Email | **Resend** | Notificaciones de transferencia, magic links custom |
| Firma digital | **@noble/ed25519** | Firma de certificados, par de claves por artista |
| Lectura NFC | NDEF estándar (browser nativo) | No requiere app — Safari iOS 14+ y Chrome Android leen automáticamente |
| Verificación SUN | **Mifare SUN** custom (cuando Plan A) | Token rotativo del NTAG424 DNA |

---

## 3. Arquitectura multi-tenant

**Principio clave:** todo el sistema se piensa como producto white-label desde el día uno. Gerardo es `artist_id = 'gerardo-campos'`. Mañana sumamos a otro artista sin tocar código.

### Estructura de URLs

```
innova-app.vercel.app/
├── /                              → Landing del producto Art Passport (B2B)
├── /[locale]/[artist-slug]/       → Sitio público del artista (ES/EN)
│   ├── /                          → Home del artista
│   ├── /colecciones               → Listado de colecciones
│   ├── /colecciones/[slug]        → Una colección
│   ├── /obra/[slug]               → Ficha pública de obra individual
│   ├── /sobre                     → Bio + exhibiciones + prensa
│   └── /contacto                  → Inquiries para coleccionistas
├── /passport/[artist]/[work-id]   → Página pública de CERTIFICADO (la que abre el NFC/QR)
│   └── ?token=...                 → Token de verificación (SUN para NFC, rotativo para QR)
└── /admin/                        → Panel privado del artista
    ├── /works                     → CRUD de obras
    ├── /collections               → CRUD de colecciones
    ├── /transfers                 → Gestión de transferencias de propiedad
    ├── /chips                     → Asignación de chip/QR a obra
    └── /settings                  → Perfil del artista, claves, dominio
```

---

## 4. Modelo de datos (Postgres)

```sql
-- Multi-tenancy raíz
create table artists (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,                  -- 'gerardo-campos'
  name text not null,                          -- 'Gerardo Campos'
  legal_name text,
  birth_date date,
  birth_place text,
  bio_es text,
  bio_en text,
  tagline_es text,
  tagline_en text,
  signature_image_url text,                    -- firma manuscrita escaneada
  public_key text not null,                    -- Ed25519 public key (para verificar firmas)
  private_key_encrypted text not null,         -- Ed25519 private key (encrypted at rest)
  primary_color text default '#C7421F',
  custom_domain text,
  instagram text,
  email text not null,
  created_at timestamptz default now()
);

-- Colecciones del artista
create table collections (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade,
  slug text not null,
  name_es text not null,
  name_en text not null,
  description_es text,
  description_en text,
  cover_image_url text,
  display_order int default 0,
  is_published boolean default true,
  created_at timestamptz default now(),
  unique(artist_id, slug)
);

-- Obras individuales
create table works (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade,
  collection_id uuid references collections(id),
  slug text not null,
  title_es text not null,
  title_en text,
  year int not null,
  technique text,                              -- 'Acrílico sobre lienzo', 'Mixta', etc.
  width_cm numeric,
  height_cm numeric,
  depth_cm numeric,
  edition_number int default 1,
  edition_total int default 1,                 -- 1 si es única, N si es edición múltiple
  description_es text,
  description_en text,
  primary_image_url text not null,
  additional_images jsonb default '[]'::jsonb,
  inspiration text,
  status text default 'available',             -- 'available' | 'sold' | 'reserved' | 'private'
  price_usd numeric,                           -- opcional, no siempre se publica
  is_published boolean default false,
  is_certified boolean default false,          -- true cuando ya tiene chip/QR asignado
  certificate_hash text,                       -- hash de los metadatos al momento de certificar
  certificate_signature text,                  -- firma Ed25519 del hash
  certified_at timestamptz,
  created_at timestamptz default now(),
  unique(artist_id, slug)
);

-- Chips (NFC) o códigos (QR) asignados a obras
create table tokens (
  id uuid primary key default gen_random_uuid(),
  work_id uuid references works(id) on delete cascade,
  artist_id uuid references artists(id) on delete cascade,
  token_type text not null,                    -- 'nfc' | 'qr'
  uid text unique not null,                    -- UID único del chip NFC o slug del QR
  chip_id text,                                -- ID físico del chip (para NTAG424)
  sun_secret text,                             -- secret AES-128 para verificación SUN (solo NFC)
  is_active boolean default true,
  programmed_at timestamptz,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- Propietarios (coleccionistas)
create table owners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  country text,
  is_anonymous boolean default false,          -- si quiere mantener anonimato en cert público
  created_at timestamptz default now()
);

-- Historial de propiedad
create table ownership_records (
  id uuid primary key default gen_random_uuid(),
  work_id uuid references works(id) on delete cascade,
  owner_id uuid references owners(id),
  acquired_from text,                          -- 'artist' | 'collector' | 'gallery'
  acquired_via text,                           -- 'direct_sale' | 'auction' | 'gift'
  acquired_at timestamptz not null,
  released_at timestamptz,                     -- null = propietario actual
  notes text,
  signature text,                              -- firma Ed25519 del registro
  created_at timestamptz default now()
);

-- Log de verificaciones (cada vez que alguien escanea/tapea)
create table verifications (
  id uuid primary key default gen_random_uuid(),
  token_id uuid references tokens(id),
  work_id uuid references works(id),
  verified_at timestamptz default now(),
  ip_hash text,                                -- IP hasheada (privacidad)
  user_agent text,
  country text,                                -- geolocation aprox
  token_value text,                            -- el token recibido (para detectar replay)
  is_valid boolean,                            -- pasó la verificación criptográfica
  notes text
);

-- Exhibiciones, prensa, colaboraciones
create table exhibitions (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade,
  title text not null,
  venue text,
  city text,
  country text,
  start_date date,
  end_date date,
  description_es text,
  description_en text,
  image_url text,
  type text default 'exhibition',              -- 'exhibition' | 'press' | 'collaboration'
  external_url text,
  display_order int default 0,
  created_at timestamptz default now()
);

-- Newsletter / inquiries
create table inquiries (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade,
  name text not null,
  email text not null,
  message text,
  type text default 'general',                 -- 'general' | 'collector' | 'press' | 'newsletter'
  work_id uuid references works(id),           -- si pregunta por una obra específica
  created_at timestamptz default now()
);
```

### Row Level Security (RLS)

Activado en todas las tablas. Reglas básicas:

- **artists** — solo el dueño puede editar su row
- **collections / works / exhibitions** — el artista solo ve/edita lo suyo
- **tokens / ownership_records / verifications** — protegidas, acceso vía API endpoints
- **público (sin auth)** — lectura de `artists.*`, `collections.is_published=true`, `works.is_published=true`, `exhibitions.*`

---

## 5. Flujos clave

### Flujo 01 — Alta de obra (panel admin)
1. Gerardo entra a `/admin/works/new`
2. Llena formulario: título, año, técnica, dimensiones, edición, fotos
3. Sube imágenes a Supabase Storage
4. Al guardar, `is_published=false`, `is_certified=false`
5. Puede previsualizar antes de publicar

### Flujo 02 — Certificación de obra
1. Desde `/admin/works/[id]`, click "Certificar"
2. El sistema genera hash SHA-256 de `{title, year, technique, dimensions, edition, image_hash, timestamp}`
3. Firma el hash con la `private_key` del artista (Ed25519)
4. Guarda `certificate_hash` y `certificate_signature` en `works`
5. Crea un `token` asociado (NFC o QR según elija)
6. Marca `is_certified=true`

### Flujo 03 — Verificación pública (la que ejecuta el coleccionista)
1. Coleccionista acerca el celular al chip NFC O escanea el QR
2. Abre `passport.innova.com/gerardo-campos/[work-id]?token=...`
3. El servidor:
   - Recupera el `token` por su UID
   - Si es NFC con SUN: valida el token criptográfico contra el `sun_secret`
   - Si es QR: valida el token rotativo (timestamp + signature)
   - Registra una `verification` (log)
   - Verifica la firma del certificado contra la `public_key` del artista
4. Renderiza la página del certificado con:
   - Imagen de la obra
   - Metadatos completos
   - Firma del artista visible
   - Propietario actual (si no es anónimo)
   - Historial de propiedad
   - Estado del certificado (✓ Auténtico)

### Flujo 04 — Transferencia de propiedad
1. Gerardo (o el actual propietario autenticado) marca "Transferir"
2. Indica nuevo propietario (nombre, email, país)
3. Sistema cierra el `ownership_record` actual (`released_at = now()`)
4. Crea un nuevo `ownership_record` con el nuevo propietario
5. Firma el registro con la clave del artista
6. Opcional: envía email al nuevo propietario con link al certificado

---

## 6. Estructura del repo

```
innova-art-passport/
├── app/
│   ├── (marketing)/              → Landing del producto Art Passport
│   │   └── page.tsx
│   ├── [locale]/[artist]/        → Sitio público del artista
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── colecciones/
│   │   ├── obra/[slug]/
│   │   ├── sobre/
│   │   └── contacto/
│   ├── passport/[artist]/[work]/ → Página de CERTIFICADO
│   │   └── page.tsx
│   ├── admin/                    → Panel privado
│   │   ├── layout.tsx
│   │   ├── (auth)/login/
│   │   ├── works/
│   │   ├── collections/
│   │   ├── transfers/
│   │   ├── chips/
│   │   └── settings/
│   └── api/
│       ├── verify/route.ts       → Endpoint público de verificación
│       ├── transfers/route.ts    → API de transferencias
│       └── webhooks/             → Webhooks (Resend, etc.)
├── components/
│   ├── ui/                       → shadcn/ui base
│   ├── public/                   → Componentes del sitio del artista
│   ├── admin/                    → Componentes del panel
│   └── certificate/              → Componentes de la página de certificado
├── lib/
│   ├── supabase/                 → Clientes server/client/admin
│   ├── crypto/                   → Funciones de firma/verificación
│   │   ├── sign.ts
│   │   ├── verify.ts
│   │   └── sun.ts                → Verificación SUN para NTAG424
│   ├── i18n/                     → Setup next-intl
│   └── utils/
├── messages/
│   ├── es.json
│   └── en.json
├── public/
├── supabase/
│   ├── migrations/               → SQL migrations
│   └── seed.sql                  → Data inicial para desarrollo
├── .env.example
├── README.md
└── PROJECT.md                    → Este archivo
```

---

## 7. Roadmap de desarrollo (por fases)

### Fase 0 — Setup (1-2 días)
- [ ] Inicializar Next.js 15 con TypeScript estricto
- [ ] Configurar Tailwind 4 + shadcn/ui
- [ ] Setup Supabase local con Docker (`supabase init`)
- [ ] Crear proyecto Supabase en cloud (free tier)
- [ ] Variables de entorno (`.env.local`, `.env.example`)
- [ ] Configurar next-intl con `es` por defecto
- [ ] Estructura de carpetas según sección 6
- [ ] Setup ESLint + Prettier
- [ ] Primer deploy en Vercel (con landing temporal)

### Fase 1 — Modelo de datos y autenticación (2-3 días)
- [ ] Crear todas las tablas según sección 4
- [ ] Configurar Row Level Security
- [ ] Crear seed.sql con Gerardo como primer artist
- [ ] Implementar Supabase Auth con magic link
- [ ] Layout de `/admin` con protección de rutas
- [ ] Login page en `/admin/(auth)/login`

### Fase 2 — Panel admin: obras y colecciones (4-5 días)
- [ ] CRUD de colecciones (`/admin/collections`)
- [ ] CRUD de obras (`/admin/works`)
  - Form con todos los campos
  - Upload de imágenes a Supabase Storage
  - Soporte para imagen principal + galería
  - Validación con Zod
- [ ] CRUD de exhibiciones (`/admin/exhibitions`)
- [ ] Vista de detalle de obra con todas sus relaciones
- [ ] Filtros y búsqueda en listados

### Fase 3 — Sitio público del artista (5-6 días)
- [ ] Layout bilingüe con switcher ES/EN
- [ ] Home del artista (`/[locale]/[artist]/`)
  - Hero con tagline
  - Colecciones destacadas
  - Obras recientes
  - CTA de contacto
- [ ] Página de colección individual con grid de obras
- [ ] Página de ficha de obra con galería, info, técnica
- [ ] Página "Sobre" con bio, exhibiciones, prensa
- [ ] Página de contacto con formulario → tabla `inquiries`
- [ ] SEO: metadata, OpenGraph, sitemap, robots.txt
- [ ] Responsive mobile-first

### Fase 4 — Sistema de certificación (4-5 días)
- [ ] Funciones de criptografía en `lib/crypto/`
  - Generación de par de claves Ed25519 por artista
  - Función `signCertificate(work)` que genera hash + firma
  - Función `verifySignature(work, signature, publicKey)`
- [ ] Botón "Certificar" en panel admin
- [ ] Endpoint API `/api/verify` para validar tokens
- [ ] Página pública de certificado `/passport/[artist]/[work]`
  - Diseño elegante, estética del artista
  - Renderiza datos firmados + estado de validez
  - Historial de propietarios visible
- [ ] Validación de tokens rotativos para QR
- [ ] Estructura preparada para SUN de NFC (implementar cuando lleguen chips)

### Fase 5 — Transferencias y propietarios (2-3 días)
- [ ] CRUD de owners en `/admin/owners`
- [ ] Flujo de transferencia de propiedad
- [ ] Vista de historial de propietarios en certificado
- [ ] Email al nuevo propietario (Resend)

### Fase 6 — Polish y deploy (3 días)
- [ ] Carga de datos reales de Gerardo (obras, colecciones, exhibiciones)
- [ ] Test E2E del flujo completo
- [ ] Optimización de imágenes (next/image)
- [ ] Análisis Lighthouse, ajustes de performance
- [ ] Configurar dominio custom
- [ ] Documentación de uso para Gerardo

### Fase 7 — Integración del hardware (cuando se decida A o B)
- [ ] **Si NFC:** programación de chips NTAG424 con SDK, verificación SUN
- [ ] **Si QR:** generación de PDFs imprimibles del certificado físico, integración con imprenta
- [ ] Capacitación a Gerardo

---

## 8. Decisiones que NO se toman ahora

Estas se posponen hasta tener feedback de Gerardo o avance del proyecto:

- **Blockchain / anchoring** — no se integra por ahora; quedará como opcional para versión 2.0.
- **Marketplace de compra-venta** — fuera de alcance v1.
- **App móvil nativa** — no se necesita, el NFC abre URL directa en navegador.
- **Sistema de pagos** — Gerardo cierra ventas off-platform; solo se registran las transferencias.
- **Multi-tenant público (registro abierto de artistas)** — la arquitectura lo soporta, pero la UI de onboarding queda para fase 2 del producto.

---

## 9. Convenciones de código

- **TypeScript estricto:** `strict: true`, sin `any`, sin `@ts-ignore` sin justificación.
- **Server Components por defecto.** Client Components solo cuando hay interactividad real (`'use client'`).
- **Server Actions** para mutaciones del admin, no API routes.
- **Validación con Zod** en todos los inputs.
- **Nombres en inglés** para código, **textos UI en ES/EN** vía next-intl.
- **Commits convencionales** (`feat:`, `fix:`, `chore:`, etc.).
- **Sin secrets en el código** — todo en `.env`, documentar en `.env.example`.

---

## 10. Variables de entorno necesarias

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_ARTIST_SLUG=gerardo-campos

# Email
RESEND_API_KEY=

# Crypto (master key para encriptar las private keys de los artistas)
MASTER_ENCRYPTION_KEY=

# (Futuro) NFC
NFC_SUN_MASTER_KEY=
```

---

## 11. Cómo arrancar

```bash
# Instalar
npm install

# Setup Supabase local
npx supabase start
npx supabase db reset

# Variables de entorno
cp .env.example .env.local
# (llenar las variables)

# Dev server
npm run dev
```

---

## 12. Para Claude Code: cómo trabajar este proyecto

1. **Lee este PROJECT.md siempre antes de tomar decisiones** de arquitectura.
2. **Avanza por fases.** No empieces la fase N+1 si la N no está cerrada.
3. **Pregunta antes de tomar decisiones grandes** (cambiar stack, agregar dependencia pesada, modificar schema).
4. **Multi-tenancy es ley.** Cualquier query que no incluya `artist_id` es un bug.
5. **El cliente no es developer.** El panel admin tiene que ser ridículamente simple. Pensá "Gerardo a las 11pm cargando una obra desde su celular".
6. **Mobile-first siempre.** El 70% de los coleccionistas verán el certificado desde un celular.
7. **Cuando dudes entre simple y elegante: simple.** Esto se va a vender a otros artistas que no son técnicos.
