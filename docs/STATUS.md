# STATUS — Estado del proyecto

> Se actualiza al cerrar cada fase. Si una sección dice "🟢 cerrada", el commit que la cierra está en `Historial`.
>
> Última actualización: 2026-05-26 · Sprint cerrado + sistema de diseño "Atelier orgánico vibrante" aplicado al sitio público (paleta OKLCH, Fraunces serif, texturas hero).

---

## Resumen ejecutivo

**Proyecto:** Innova · Art Passport — Plataforma multi-tenant de marca personal + certificación digital de obras de arte.
**Primer tenant:** Gerardo Campos (artista plástico venezolano).
**Stack:** Next.js 16 · TypeScript estricto · Tailwind 4 · shadcn/ui (`base-nova`) · Supabase · pnpm.
**Repo:** `C:\Users\PCELL\proyectos\innova-art-passport`.

| Métrica | Valor actual |
|---|---|
| Fases completadas | F0-F5 + F8 + F9 + F10 (resta F6 deploy + F7 hardware) |
| Tablas Postgres | 13 (artists, collections, works, tokens, owners, ownership_records, verifications, exhibitions, inquiries, events, reservations, newsletter_subscribers, orders) |
| Rutas implementadas | 42 |
| Server Actions | 24 |
| Server Components | 30+ páginas/layouts |
| Client Components | 16 |
| Componentes UI shadcn | 12 |
| Módulos crypto | 5 (canonical, encryption, keys, certificate, ownership) |
| Módulos pagos | adapter pattern: manual activo + stubs Stripe/Binance |
| Email | Wrapper Resend + 3 templates (transfer, reservation, post-event) |
| PWA | Serwist + manifest + iconos placeholder + banner instalar |
| Idiomas soportados | ES + EN |
| Decisión hardware NFC vs QR | ⏳ pendiente del cliente |

---

## Por fase

### Fase 0 — Setup 🟢 cerrada (`fb81dc6` · 2026-05-19)

- Next.js 16 + TS estricto + Tailwind 4 + ESLint
- shadcn/ui inicializado (preset `base-nova`, neutral)
- 23 directorios según PROJECT.md sección 6
- Supabase local Docker arrancado (API 54321, Studio 54323, Mailpit 54324, DB 54322)
- `.env.example`, `.env.local`, deps base (`@supabase/{supabase-js,ssr}`, `next-intl`, `@noble/{ed25519,hashes}`, `zod`, `resend`)
- PROJECT.md actualizado: Next 15 → 16
- `.gitignore` permite commitear `.env.example`

**Decisión:** Next 16 sobre 15 (la versión que pedía el doc original). Razón: `create-next-app@latest` instaló 16; revisión de breaking changes (proxy.ts, cookies async) no bloquea ninguna feature del roadmap.

---

### Fase 1 — Modelo de datos + auth 🟢 cerrada (`7c8b9cb` · 2026-05-19)

**Schema (9 tablas):** `artists`, `collections`, `works`, `tokens`, `owners`, `ownership_records`, `verifications`, `exhibitions`, `inquiries`.
**RLS:** activado en las 9. Helper `is_artist_owner(uuid)` SECURITY DEFINER. Policies por tabla.
**Storage:** bucket `works` público, RLS por slug del artista.
**Triggers:** `updated_at` en artists/collections/works · `handle_new_user_link_artist` en `auth.users` insert.
**Auth:** magic link Supabase. `proxy.ts` (Next 16, **no `middleware.ts`**) protege `/admin/*`. Login, callback, signout.
**Seed:** Gerardo + 4 colecciones + 4 exhibiciones de muestra.
**Clientes Supabase:** `client.ts`, `server.ts`, `admin.ts`, `proxy.ts` — typed con `Database`.

**Cambios Next 16 aplicados:**
- `middleware.ts` → `proxy.ts` raíz, función `proxy()` (no `middleware`)
- `await cookies()` en server clients

---

### Fase 2 — Panel admin: CRUD 🟢 cerrada (`5b436b1` + `d21c4f6` · 2026-05-19)

**Cimientos** (`5b436b1`):
- Tipos generados desde schema (`lib/supabase/database.types.ts`, 679 líneas)
- Clientes Supabase ahora `<Database>` tipados
- `requireArtist()` — helper obligatorio: cualquier query del admin pasa por acá
- `slugify()` con normalización NFD
- Sidebar admin con estado activo + indicadores de fase
- Sonner integrado al layout
- 12 componentes shadcn agregados

**CRUD Colecciones** (`5b436b1`):
- Lista en tabla, alta, edición, eliminar con dialog
- Form bilingüe ES/EN, slug autogenerado, flag `is_published`
- Server actions con Zod + doble defensa multi-tenant (`.eq('artist_id')`)

**CRUD Exhibiciones** (`d21c4f6`):
- Lista en tabla con tipo + lugar + fecha
- Tipos: exhibition / press / collaboration
- Mismo patrón que colecciones

**CRUD Obras** (`d21c4f6`):
- Grid de cards con imagen, badge de estado y certificación
- Upload de imagen primaria al bucket `works`, path `<artist_slug>/<work_slug>/primary-<ts>.<ext>`
- Preview en cliente con `URL.createObjectURL` antes de subir
- Form complejo: títulos ES/EN, año, técnica, dimensiones, edición N/total, colección (select dinámico), status, precio USD, descripciones, inspiración, is_published
- `next.config.ts` con `remotePatterns` para 127.0.0.1:54321 y `*.supabase.co`

**Hallazgo importante:** shadcn `base-nova` usa `@base-ui/react`, **no soporta `asChild`**. Patrón canónico: aplicar `buttonVariants()` directamente al `<Link>` o `<DialogTrigger>`.

**Fuera de scope (a propósito):**
- `additional_images` (galería) — el schema lo soporta, UI pateada
- Filtros y búsqueda — sumar cuando haya volumen
- `/admin/settings`, `/admin/transfers`, `/admin/chips` — son F4/F5/F7

---

### Fase 3 — Sitio público bilingüe 🟢 cerrada (`c1d816b` · 2026-05-19)

**Cimientos i18n (next-intl 4 + Next 16):**
- `lib/i18n/routing.ts` con `defineRouting` (locales ES/EN, default ES, `localePrefix: "always"`)
- `lib/i18n/request.ts` con `getRequestConfig` que valida con `hasLocale`
- `lib/i18n/navigation.ts` con `createNavigation` (Link, redirect, usePathname...)
- `next.config.ts` envuelto con `createNextIntlPlugin("./lib/i18n/request.ts")`
- `global.d.ts` tipa los mensajes — autocompletado en `t("...")`
- `proxy.ts` compone next-intl middleware + Supabase auth proxy:
  - `/admin/*` → solo auth
  - `/api/*` y `/passport/*` → passthrough
  - resto → intl middleware

**Layouts:**
- `app/[locale]/layout.tsx` con `NextIntlClientProvider` y `setRequestLocale`
- `app/[locale]/[artist]/layout.tsx` carga artist + nav + footer + `generateMetadata` con OpenGraph

**Páginas (todas con `setRequestLocale` + `hasLocale` + `generateMetadata`):**
- `/[locale]/[artist]` — Home: hero con tagline + accent color del artista, colecciones destacadas, obras recientes, CTA
- `/[locale]/[artist]/colecciones` — Lista en grid
- `/[locale]/[artist]/colecciones/[slug]` — Detalle con grid de obras de la colección
- `/[locale]/[artist]/obra/[slug]` — Ficha con imagen grande + metadatos completos + CTA contacto + badge "certificada"
- `/[locale]/[artist]/sobre` — Bio + exhibiciones agrupadas (exhibition/press/collaboration)
- `/[locale]/[artist]/contacto` — Form con tipo de consulta + soporte `?work=<slug>` para consultas sobre obra específica

**Server Actions:**
- `submitInquiry` — usa `createAdminClient` para inserción pública sin sesión

**Componentes públicos:**
- `ArtistNav` (client) — header sticky con switcher ES/EN + menú mobile
- `ArtistFooter` (server) — email, instagram, "powered by"

**Data layer:**
- `lib/public/artist-data.ts` — 6 helpers con `cache()` de React: `getArtistBySlug`, `getArtistCollections`, `getCollectionBySlug`, `getArtistWorks`, `getWorkBySlug`, `getArtistExhibitions`

**SEO:**
- `app/robots.ts` — disallow `/admin` y `/api`
- `app/sitemap.ts` — itera artistas × (colecciones + obras + páginas estáticas) × locales
- `generateMetadata` por página con OpenGraph (incluyendo imagen en ficha de obra)
- Raíz `/` redirige a `/es/<default-artist-slug>`

**Mobile-first:** Header colapsa en mobile, grids responsive, dimensiones fluidas con clamp implícito por Tailwind.

**Hallazgos:**
- next-intl 4 obliga `NextIntlClientProvider` aún si no usás client hooks (cambio respecto a 3.x)
- `hasLocale(routing.locales, raw)` actúa como type guard que narrowa `string` a `Locale`
- `setRequestLocale` debe llamarse en cada page que use `getTranslations`

---

### Fase 4 — Certificación criptográfica 🟢 cerrada (`9d1a96d` · 2026-05-19)

**Migración** `20260519204048_certificate_payload.sql`:
- Agrega `works.certificate_payload jsonb` (snapshot completo)
- Index `works_certified_idx (artist_id) where is_certified = true`

**Módulos `lib/crypto/`:**
- `canonical.ts` — JSON canónico con claves ordenadas recursivamente
- `encryption.ts` — AES-256-GCM con `MASTER_ENCRYPTION_KEY`. Envelope `base64(iv \|\| tag \|\| ciphertext)`. Dev key estable derivada de "dev-only-..." vía SHA-256
- `keys.ts` — Ed25519 via @noble/ed25519 v3 (hook sha512 con @noble/hashes). `generateArtistKeypair`, `signWithArtist`, `verifyArtistSignature`, `isPlaceholderKey`, helpers hex
- `certificate.ts` — payload v1.0 inmutable, `buildPayload`, `hashPayload`, `signPayload`, `verifyPayload`, `hashImageFromUrl`

**Payload v1.0 (firmado):**
```json
{
  "version": "1.0",
  "certified_at": "ISO UTC",
  "artist": { "slug", "name", "public_key" (hex) },
  "work": { "id", "slug", "title_es", "title_en", "year", "technique",
            "width_cm", "height_cm", "depth_cm",
            "edition_number", "edition_total" },
  "image_sha256": "<hex de bytes de la imagen primaria>"
}
```
Canonical JSON → SHA-256 → firma Ed25519. Persistido como `certificate_payload`, `certificate_hash`, `certificate_signature`.

**Admin:**
- `/admin/settings` — perfil + sección de claves: si no hay, "Generar mi par de claves"; si hay, muestra la pública (hex) + `<details>` para regenerar con confirmación literal "REGENERAR" (regenerar marca `is_certified=false` en todas las obras → invalidación correcta)
- `/admin/works/[id]` — bloque "Certificación digital" con `CertifyButton`:
  - Si no hay claves → mensaje "generá tu par primero"
  - Si no hay imagen → mensaje "subí una imagen"
  - Si OK no certificada → botón "Certificar obra"
  - Si certificada → badge verde + botón "Revocar certificación"

**Endpoint `/api/verify`:**
- GET con `?artist=&work=&token=`
- Recarga obra, reverifica firma server-side, logea row en `verifications` con IP hasheada (SHA-256 truncada)
- Devuelve `{valid, token_valid, certified_at, payload, signature}`

**Página `/passport/[artist]/[work]`:**
- No localizada (URL única que va impresa en chip/QR)
- `dynamic = "force-dynamic"` (cada hit logea verification)
- Diseño premium notarial: badge auténtico/inválido en top, imagen grande, identidad de obra, bloque del artista con firma manuscrita, datos firmados desplegados, propiedad actual + historial (respeta `is_anonymous`), `<details>` con explicación criptográfica
- `robots: { index: false }` — los certificados no son para SEO
- OpenGraph para compartir el link

**Seguridad y decisiones:**
- Private key SIEMPRE encriptada at-rest con AES-256-GCM. Se desencripta solo dentro de `signWithArtist()` y nunca se retorna.
- Regenerar invalida todos los certificados previos (es correcto: la nueva pública no verifica firmas viejas). Marcamos `is_certified=false` en bulk.
- IP del verificador se hashea (`SHA-256` truncado a 32 hex chars) — registro útil para auditoría sin guardar PII.
- Token NFC/QR se acepta y logea, pero validación criptográfica real (SUN/HMAC rotativo) llega en Fase 7. Por ahora si matchea `tokens.uid` registrado → OK.

---

### Fase 5 — Transferencias y propietarios 🟢 cerrada (`eef623d` · 2026-05-19)

**Criptografía nueva:**
- `lib/crypto/ownership.ts` — payload v1.0 firmado Ed25519:
  ```
  { version, signed_at, work_id, owner_id, owner_name,
    acquired_at, acquired_from, acquired_via }
  ```
  Canonical JSON → SHA-256 → firma. Persistida en `ownership_records.signature`.

**Email (`lib/email/`):**
- `client.ts` — wrapper Resend. Si `RESEND_API_KEY` no está, vuelve no-op con log (no rompe en dev). From por default: `Innova · Art Passport <no-reply@innova.local>`.
- `templates/transfer.ts` — HTML + text plano para la notificación con link al certificado. Escapa HTML del nombre/título.

**CRUD `/admin/owners`:**
- Lista: deduplica owners de `ownership_records` filtrados por artist (con `works!inner(artist_id)`). Muestra activos / total de obras por owner.
- Alta / edición / eliminar (validando pertenencia al artist vía join).
- `deleteOwner` bloquea si el owner tiene `ownership_records` con `released_at IS NULL`.
- RLS no tiene policies para `owners` → siempre vía `createAdminClient()` server-side.

**Flujo `/admin/transfers`:**
- Lista de obras con propietario actual (badge "En poder del artista" si no hay ownership).
- `/admin/transfers/[workId]` muestra form + historial.
- `TransferForm` permite elegir owner existente o crear inline (nombre + email + país + anónimo).
- Selección de `acquired_at` (date), `acquired_from` (artist/collector/gallery), `acquired_via` (direct_sale/auction/gift).
- Checkbox "Notificar por email" (default ON).
- `transferWork` server action:
  1. Valida work pertenece al artist
  2. Resuelve owner (existente o crea)
  3. Cierra ownership previo (`released_at = now()`)
  4. Firma payload v1.0 con `signOwnership`
  5. Inserta nuevo `ownership_records` con signature hex
  6. Envía email opcional (si hay key + owner.email)
  7. Revalida `/admin/transfers`, `/admin/owners`, `/passport/<artist>/<work>`

**UI:**
- Sidebar admin: agregado "Coleccionistas" y "Transferencias" como activos (estaban marcados como F5/disabled).
- Dashboard `/admin`: tarjetas reordenadas, ya no muestran "Fase X" en módulos cerrados.

**Decisiones:**
- Los `ownership_records` ya cerrados nunca se borran (auditoría). `deleteOwner` no toca historial.
- Si el email falla, la transferencia NO aborta — el registro firmado ya está, el email es secundario.
- Owner anónimo: en certificado muestra "Colección privada"; el nombre real queda solo en admin.
- La firma `Ed25519` cubre el snapshot del momento — si después se renombra al owner, la firma sigue siendo válida sobre el nombre que estaba al firmar.

---

### ADDENDUM_01 (2026-05-19) — Re-enfoque y nuevas fases

- Alcance reducido a $1.000 USD / 45-60 días.
- Hardware NFC y pasarela real se posponen a fase futura paga.
- F4 (crypto) y F5 (transfers UI) **ya construidas se quedan activas** — el addendum dice "no se borra ni rehace nada".
- 3 fases nuevas (8, 9, 10).

---

### Fase 8 — Eventos y reservas 🟢 cerrada (`25f184d` · 2026-05-19)

**Schema:**
- Tablas `events`, `reservations` con RPC `create_reservation` atómico (SELECT FOR UPDATE)
- Tabla `newsletter_subscribers` para captación
- Cron Vercel `/api/cron/post-event-emails` diario a las 10 UTC

**Sitio público:**
- `/eventos` listado con cards (cupos restantes, badge soldOut)
- `/eventos/[slug]` detalle + form lateral sticky
- Códigos de reserva tipo `GC-XXXX` (sin caracteres confundibles)

**API:**
- `POST /api/reservations` con cupo atómico, devuelve código + envía email con ICS adjunto
- `GET /api/cron/post-event-emails` con CRON_SECRET — envía agradecimiento + cupón opcional

**Admin:**
- `/admin/events` CRUD completo + emails configurables (asunto/cuerpo overrideables + cupón)
- `/admin/events/[id]/reservations` con filtros por status, marcar attended/no_show/cancelled, export CSV

---

### Fase 9 — Tienda + checkout (sin pasarela real) 🟢 cerrada (`5f1bc13` · 2026-05-19)

**Adapter pattern `lib/payments/`:**
- `ManualPaymentProvider` activo (no cobra, deja orden pending)
- Stubs `stripe.ts.disabled` y `binance.ts.disabled` con instrucciones de activación
- `post-payment.ts` con hooks que SOLO se ejecutarán cuando se active pasarela real

**Sitio público:**
- `/tienda` catálogo según `works.is_for_sale` + `price_display`
- Carrito client-side (`useSyncExternalStore` + localStorage, sin Zustand)
- `CartPanel` drawer lateral
- `/tienda/checkout` form completo con datos comprador + envío
- `/tienda/gracias` confirmación

**Server action `submitCheckout`:**
- Crea N orders (1 por item — obras únicas)
- 2 emails: al artist con detalles, al comprador confirmando recepción
- No cobra. El artista coordina pago/envío off-platform.

**`/certificados`** placeholder activable.

---

### Fase 10 — PWA 🟢 cerrada (`09d5162` · 2026-05-19)

- **Serwist** (`@serwist/next` v9.5) — fork moderno de next-pwa, mejor soporte App Router
- `next.config.ts` envuelto con `withSerwistInit`
- `app/sw.ts` service worker con tres estrategias:
  - `/admin/*` y `/api/auth/*` → NetworkFirst con timeout 5s (datos privados)
  - Navegación pública → StaleWhileRevalidate (velocidad + frescura)
  - Default Serwist para assets, fonts, imágenes
- `app/manifest.ts` dinámico con 5 iconos (192/256/384/512/512-maskable)
- Iconos placeholder color brand (#C7421F) — reemplazar antes de deploy real
- `InstallPwaBanner` discreto: aparece a los 30s, persiste dismiss 7 días, iOS muestra hint manual (Safari no dispara `beforeinstallprompt`)
- `app/layout.tsx` con `themeColor`, `viewport`, `appleWebApp`
- **Build con webpack** (`next build --webpack`) porque Serwist no soporta Turbopack todavía

---

### Fase 6 — Polish + deploy 🟢 cerrada (deploy-ready · `f40d934` · 2026-05-19)

**Hardening web:**
- `next.config.ts` headers de seguridad globales: CSP (compatible Supabase + Tailwind + Resend), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restrictiva, `Strict-Transport-Security` (HSTS preload).
- `/admin/*` recibe header `X-Robots-Tag: noindex, nofollow`.

**UX/error pages:**
- `app/not-found.tsx` 404 amigable con link al inicio.
- `app/error.tsx` global error boundary con botón "Reintentar" y `error.digest` para soporte.

**Admin completado:**
- `/admin/settings` ahora edita perfil completo (nombre, legal_name, taglines ES/EN, bios ES/EN, color de marca con `<input type=color>`, instagram, email, URL firma manuscrita) además de las claves.
- `/admin/works/[id]` con `QuickToggles`: badges clickables para "publicada / borrador" y "en tienda / fuera de tienda" sin entrar a editar el form.
- Server actions `updateProfile`, `togglePublished`, `toggleForSale`.

**Performance / imágenes:**
- `lib/utils/image-loader.ts` con `supabaseImageLoader` (custom `next/image` loader que usa Supabase transformations `width` + `quality` + `resize`). Aplicable selectivamente donde lo necesitemos.

**Secretos generados:**
- `MASTER_ENCRYPTION_KEY` real (32 bytes base64) en `.env.production.local`.
- `CRON_SECRET` real (32 bytes hex) en `.env.production.local`.
- `.env.example` actualizado con `CRON_SECRET`.

**Documentación de deploy:**
- `DEPLOYMENT.md` paso a paso completo (Supabase cloud, Vercel env vars, Resend, dominio, iconos PWA, troubleshooting, mantenimiento).
- `supabase/cloud-dump.sql` consolidado generado (657 líneas) — pegar en Supabase SQL editor del cloud.

**Lint clean:** ESLint config excluye `public/sw.js` y otros artifacts de Serwist.

---

### Fase 7 — Hardware NFC o QR ⚪ pendiente (espera decisión cliente, fuera del addendum)

- **Si NFC:** programación NTAG424 DNA, verificación SUN, lectura nativa browser (NDEF)
- **Si QR:** PDFs imprimibles + integración con imprenta
- Capacitación a Gerardo

**Estimación:** 2-4 días.

---

## Riesgos abiertos

1. **Decisión NFC vs QR** — no bloquea fases 0-6 pero define costo y logística (chips ≈ $30-40 USD para 20 NTAG215 de prueba; envío a Venezuela vía casillero Miami).
2. **Cuenta Resend** — no creada aún. Bloqueante para emails de transferencia (Fase 5). Free tier hasta 3.000 emails/mes.
3. **Dominio custom** — no comprado. Sugerencias del prompt original: `innovaart.io`, `artpassport.app`, `signedby.art`.
4. **Cleanup de imágenes huérfanas en Storage** — `deleteWork` no borra archivos. Pendiente para una iteración de pulido (probablemente un trigger Postgres → función Edge, o cron).
5. **Migrations al cloud** — locales aplicadas, cloud pendiente. Plan: aplicar antes de Fase 6 deploy.

---

## Historial de commits

| Hash | Fecha | Fase | Tema |
|---|---|---|---|
| `fb81dc6` | 2026-05-19 | F0 | Setup Next 16 + Tailwind 4 + shadcn + Supabase local |
| `7c8b9cb` | 2026-05-19 | F1 | Schema + RLS + storage + auth magic link |
| `5b436b1` | 2026-05-19 | F2.A | Tipos + helpers admin + CRUD Colecciones |
| `d21c4f6` | 2026-05-19 | F2.B | CRUD Exhibiciones + Obras (con upload Storage) |
| `12287a6` | 2026-05-19 | Docs | MAP + STATUS + BEST_PRACTICES + AGENTS.md |
| `c1d816b` | 2026-05-19 | F3 | Sitio público bilingüe + SEO + sitemap |
| `9d1a96d` | 2026-05-19 | F4 | Certificación criptográfica Ed25519 + /passport |
| `eef623d` | 2026-05-19 | F5 | Transferencias y propietarios + email Resend |
| `102cff4` | 2026-05-19 | ADD | ADDENDUM_01 + schema extendido + rename /historia + /trabajos |
| `25f184d` | 2026-05-19 | F8 | Eventos + reservas + cron post-evento + email ICS |
| `5f1bc13` | 2026-05-19 | F9 | Tienda + checkout + adapter pattern (sin pasarela) |
| `09d5162` | 2026-05-19 | F10 | PWA con Serwist + manifest + banner instalar |
| `2f5de1d` | 2026-05-19 | F10 | Untrack public/sw.js + fijar hash F10 |
| `f40d934` | 2026-05-19 | F6 | Polish: hardening + perfil completo + toggles + DEPLOYMENT.md + secrets |
