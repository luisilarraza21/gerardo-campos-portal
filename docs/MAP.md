# MAP — Mapa de nodos del sistema

> **Regla:** este archivo es la fuente única de verdad de **qué existe** en el repo: cada ruta, cada botón, cada server action, cada tabla, cada policy. Se actualiza en el mismo commit donde se crea/modifica el nodo. Si está acá pero no en el código, es bug. Si está en el código pero no acá, es bug.
>
> Última actualización: 2026-10-08 · Brief estratégico no listado (`/brief`) + `/admin/briefs`. Antes (2026-07-14): Auth con equipo co-admin, checkout con métodos de pago manuales, limpieza visual + WorkLightbox, contenido "A Gran Escala 2022" + colección New Age.

---

## Leyenda

- 🟢 = implementado y funcionando
- 🟡 = placeholder / stub (existe pero no hace nada útil aún)
- ⚪ = planificado, aún no creado
- 🔒 = requiere sesión autenticada
- 🌐 = público (sin sesión)
- 🛡️ = pasa por `requireArtist()` (artist_id forzado)

---

## 1. Rutas (URL → archivo → qué hace)

### 1.1 Públicas — sitio del artista 🌐

| URL | Archivo | Estado | Descripción |
|---|---|---|---|
| `/` | `app/page.tsx` | 🟢 🌐 | Redirige a `/es/<default-artist-slug>` |
| `/[locale]` | `app/[locale]/layout.tsx` | 🟢 🌐 | Layout raíz bilingüe con `NextIntlClientProvider` |
| `/[locale]/[artist]` | `app/[locale]/[artist]/page.tsx` | 🟢 🌐 | Home del artista: hero + colecciones + obras recientes + CTA |
| `/[locale]/[artist]/colecciones` | `app/[locale]/[artist]/colecciones/page.tsx` | 🟢 🌐 | Listado de colecciones |
| `/[locale]/[artist]/colecciones/[slug]` | `app/[locale]/[artist]/colecciones/[slug]/page.tsx` | 🟢 🌐 | Detalle de colección con grid de obras |
| `/[locale]/[artist]/obra/[slug]` | `app/[locale]/[artist]/obra/[slug]/page.tsx` | 🟢 🌐 | Ficha pública de obra: imagen + metadatos + CTA contacto |
| `/[locale]/[artist]/objetos-privados` | `app/[locale]/[artist]/objetos-privados/page.tsx` | 🟢 🌐 (pantalla "no encontrado" hasta publicar la colección) | **Colección de Objetos de Diseño Privados** (pedido de Rafael Prato, 2026-11-10): obras intervenidas por Gerardo que ya tienen dueño. Se alimenta de la colección con slug `objetos-de-diseno-privados` (`lib/public/private-collection.ts`) — el equipo carga las obras desde `/admin/works` eligiendo esa colección. Muestra la grilla con etiqueta "Con dueño", **sin precio, sin carrito y sin nombre del propietario**; el CTA final invita a encargar una intervención, no a comprar. Mientras la colección no esté publicada en el admin muestra la pantalla de "no encontrado" con `noindex` y título genérico (el código HTTP es 200, igual que cualquier colección sin publicar, por el streaming de `loading.tsx`). `/colecciones/objetos-de-diseno-privados` redirige aquí y la tarjeta de `/colecciones` apunta aquí. No está en el nav principal (ya tiene 8 ítems) |
| `/[locale]/[artist]/a-gran-escala-2022` | `app/[locale]/[artist]/a-gran-escala-2022/page.tsx` | 🟢 🌐 | Mini-catálogo estático exposición "A Gran Escala 2022": 11 obras con ficha técnica completa, imágenes fondo blanco |
| `/[locale]/[artist]/sobre` | `app/[locale]/[artist]/sobre/page.tsx` | 🟢 🌐 | Bio + exhibiciones + prensa + colaboraciones |
| `/[locale]/[artist]/contacto` | `app/[locale]/[artist]/contacto/page.tsx` | 🟢 🌐 | Form de contacto → tabla `inquiries` |
| `/robots.txt` | `app/robots.ts` | 🟢 🌐 | Generado dinámicamente |
| `/sitemap.xml` | `app/sitemap.ts` | 🟢 🌐 | Itera artistas × colecciones × obras × locales |

### 1.2 Certificado público 🌐

| URL | Archivo | Estado | Descripción |
|---|---|---|---|
| `/passport/[artist]/[work]?token=...` | `app/passport/[artist]/[work]/page.tsx` | 🟢 🌐 | Página premium del certificado: verifica firma Ed25519 server-side, muestra payload firmado, propietario actual + historial, badge "auténtico/inválido", logea verification |
| `/brief` | `app/brief/page.tsx` | 🟢 🔗 no listada | **Brief estratégico (REF GCE-BRIEF-01)** — cuestionario de 10 secciones / 30 preguntas para clientes del estudio; el link se adjunta a un PDF. Sin locale (solo ES). **No está en el nav, footer, sitemap ni robots** (`robots.ts` lo desautoriza y `next.config.ts` manda `X-Robots-Tag: noindex, nofollow, noarchive`). Borrador en `localStorage` (clave `gce-brief-draft-v1`); si el guardado falla muestra plan B con WhatsApp de Gerardo/Prato + "Copiar respuestas" |
| `/pel/index.html`, `/pel/summer.html`, `/pel/p.html`, `/pel/mundo.html` | `public/pel/*.html` | 🟢 🌐 sin indexar | **Penguin Endless Love (sitio embebido, código de Rafael Prato intacto)** — HTML + ES modules + Three.js servidos como estáticos desde `public/pel/` (traspaso `PEL_para_programador.zip`, 2026-10-20). `index` = hero 3D + configurador + merch + solicitud; `summer` = colección Endless Summer; `p.html` = página del chip NFC (bautizo + certificado); `mundo.html` = la isla. **Modo demostración** (localStorage + colonia de ejemplo) hasta que se defina `window.PEL_CONFIG` (Fase 3, chips reales). Three.js 0.160.0 vendorizado en `public/pel/vendor/three/` (sin CDN de scripts). CSP propio en `next.config.ts` (permite Google Fonts), `noindex` y `robots.ts` lo desautoriza. `proxy.ts` excluye `pel/.*` del intl. Typografía propia (Montserrat + Hanken Grotesk), distinta de BRAND.md a propósito (sub-marca) |
| `/aliados/[token]` | `app/aliados/[token]/page.tsx` | 🟢 🔗 privada | **Círculo de Aliados Comerciales** — página privada por invitación (solo ES, sin locale). El token identifica a un aliado activo (`allies`); inválido/inexistente/desactivado → 404 idéntico. Muestra bienvenida + comisión del aliado, protocolo de venta/entrega, catálogo en vivo (obras publicadas `available`, con comisión estimada donde el precio es público), PDF del catálogo y formulario de paquete gráfico. `noindex`, `no-store`, sin caché de SW. Botones WhatsApp a Gerardo/Prato solo si `lib/allies/config.ts` tiene sus teléfonos |

### 1.3 Admin 🔒
*(Fase 1-2 cerradas)*

| URL | Archivo | Estado | Descripción |
|---|---|---|---|
| `/admin` | `app/admin/page.tsx` | 🟢 🛡️ | Dashboard con tarjetas de cada módulo |
| `/admin/login` | `app/admin/(public)/login/page.tsx` | 🟢 🌐 | Pantalla de login (email + contraseña) |
| `/admin/collections` | `app/admin/collections/page.tsx` | 🟢 🛡️ | Lista colecciones |
| `/admin/collections/new` | `app/admin/collections/new/page.tsx` | 🟢 🛡️ | Crear colección |
| `/admin/collections/[id]` | `app/admin/collections/[id]/page.tsx` | 🟢 🛡️ | Editar + eliminar colección |
| `/admin/exhibitions` | `app/admin/exhibitions/page.tsx` | 🟢 🛡️ | Lista exhibiciones/prensa/colabs |
| `/admin/exhibitions/new` | `app/admin/exhibitions/new/page.tsx` | 🟢 🛡️ | Crear |
| `/admin/exhibitions/[id]` | `app/admin/exhibitions/[id]/page.tsx` | 🟢 🛡️ | Editar + eliminar |
| `/admin/works` | `app/admin/(protected)/works/page.tsx` | 🟢 🛡️ | Grid de obras |
| `/admin/works/new` | `app/admin/(protected)/works/new/page.tsx` | 🟢 🛡️ | Crear obra + upload imagen |
| `/admin/works/[id]` | `app/admin/(protected)/works/[id]/page.tsx` | 🟢 🛡️ | Editar + eliminar obra |
| `/admin/owners` | `app/admin/owners/page.tsx` | 🟢 🛡️ | Lista de coleccionistas (deduplicados de ownership_records con join al artista) |
| `/admin/owners/new` | `app/admin/owners/new/page.tsx` | 🟢 🛡️ | Crear coleccionista |
| `/admin/owners/[id]` | `app/admin/owners/[id]/page.tsx` | 🟢 🛡️ | Editar + eliminar coleccionista (bloquea delete si tiene obra activa) |
| `/admin/transfers` | `app/admin/transfers/page.tsx` | 🟢 🛡️ | Tabla de obras con propietario actual + acción transferir |
| `/admin/transfers/[workId]` | `app/admin/transfers/[workId]/page.tsx` | 🟢 🛡️ | Form de transferencia + historial de la obra |
| `/admin/allies` | `app/admin/(protected)/allies/page.tsx` | 🟢 🛡️ | Aliados comerciales: alta (nombre, contacto interno, comisión %), copiar link de invitación, activar/desactivar acceso, regenerar link (invalida el anterior), editar; visitas y última visita; solicitudes de paquete gráfico (marcar enviado/cancelar) |
| `/admin/briefs` | `app/admin/(protected)/briefs/page.tsx` | 🟢 🛡️ | Briefs recibidos por `/brief`: lista con respuestas plegables, estado (nuevo/revisado/archivado), "Responder por correo" y contador de nuevos |
| `/admin/penguin` | `app/admin/(protected)/penguin/page.tsx` | 🟢 🛡️ | Solicitudes del sitio `/pel/` (piezas y merch): lista con datos completos, estado (nueva/contactada/archivada), "Responder por correo". Acción `setPelRequestStatus` (siempre `.eq('artist_id')`) |
| (todas las `/admin/*` protegidas) | `app/admin/(protected)/error.tsx` | 🟢 | Pantalla de error propia del admin (dentro del layout, con menú): explica qué hacer, botón Reintentar y volver a obras. Reemplaza a la pública "Algo se rompió" en el admin |
| `/admin/chips` | `.gitkeep` | ⚪ | Asignación NFC/QR — Fase 7 |
| `/admin/settings` | `app/admin/settings/page.tsx` | 🟢 🛡️ | Perfil del artista + clave pública + generar/regenerar par Ed25519 |

### 1.4 API Routes

| URL | Archivo | Método | Estado | Descripción |
|---|---|---|---|---|
| `/api/auth/callback` | `app/api/auth/callback/route.ts` | GET | 🟢 🌐 | Magic link callback: code → session cookie |
| `/api/auth/signout` | `app/api/auth/signout/route.ts` | POST | 🟢 🔒 | Cierra sesión y redirige a login |
| `/api/verify` | `app/api/verify/route.ts` | GET | 🟢 🌐 | Verificación server-side: recarga obra, reverifica firma Ed25519, logea row en `verifications`, devuelve JSON con `{valid, token_valid, certified_at, payload, signature}` |
| `/api/pel/request` | `app/api/pel/request/route.ts` | POST | 🟢 🌐 | Recibe la solicitud del configurador/merch de `/pel/` (reemplaza a FormSubmit). Zod, máx. 5/24 h por correo, inserta en `pel_requests` con service_role y avisa por email al artista (no-op sin `RESEND_API_KEY`). Responde `{success:"true"}` que es lo que espera `public/pel/js/main.js`. Ignora `_subject/_template/_captcha/_autoresponse` de FormSubmit (la autorespuesta al cliente NO se envía: dejaría a un tercero controlar el texto de un correo saliente) |
| `/api/transfers` | `app/api/transfers/.gitkeep` | ⚪ | ⚪ | API de transferencias — Fase 5 |
| `/api/webhooks/...` | `app/api/webhooks/.gitkeep` | ⚪ | ⚪ | Webhooks (Resend, etc.) — Fase 5+ |

---

## 2. Botones, links y acciones por pantalla

### 2.1 `/admin/login` 🌐

| Elemento | Tipo | Acción / destino |
|---|---|---|
| Input `email` | text | Captura email |
| Input `password` | password | Captura contraseña |
| Botón **"Entrar"** | submit form | Server Action `signInWithPassword` → `supabase.auth.signInWithPassword()`, redirige a `next` en éxito |
| Banner `?error=…` | feedback | Mensaje de error |

**Server Action:** `app/admin/(public)/login/actions.ts:signInWithPassword(formData)`
- Valida con Zod (`email`, `password`, `next`)
- Llama `supabase.auth.signInWithPassword`
- Redirige a `next` o devuelve `{error: "Correo o contraseña incorrectos."}` al cliente
- Reemplaza el flujo previo de magic link (`sendMagicLink` / `signInWithOtp`) — pensado para habilitar el equipo co-admin sin depender de emails salientes por usuario

### 2.2 `/admin` 🔒

| Elemento | Tipo | Destino |
|---|---|---|
| Tarjeta "Obras" | link | `/admin/works` |
| Tarjeta "Colecciones" | link | `/admin/collections` |
| Tarjeta "Transferencias" | link disabled | `/admin/transfers` — Fase 5 |
| Tarjeta "Chips / QR" | link disabled | `/admin/chips` — Fase 7 |
| Tarjeta "Ajustes" | link disabled | `/admin/settings` — Fase 4 |

### 2.3 Layout admin (común a toda `/admin/*`)

| Elemento | Tipo | Destino |
|---|---|---|
| Logo "Innova · Art Passport" | texto | — |
| Pill con nombre del artista | texto | — |
| Email del usuario (≥sm) | texto | — |
| Botón **"Salir"** | submit form | `POST /api/auth/signout` |
| Sidebar — "Inicio" | link | `/admin` |
| Sidebar — "Obras" | link | `/admin/works` |
| Sidebar — "Colecciones" | link | `/admin/collections` |
| Sidebar — "Exhibiciones" | link | `/admin/exhibitions` |
| Sidebar — "Transferencias" | disabled F5 | — |
| Sidebar — "Chips / QR" | disabled F7 | — |
| Sidebar — "Ajustes" | disabled F4 | — |
| `<Toaster />` Sonner | overlay | feedback de errores en server actions |

### 2.4 `/admin/collections`

| Elemento | Tipo | Acción |
|---|---|---|
| Botón **"Nueva colección"** | link | `/admin/collections/new` |
| Tabla — columna "#" | display | `display_order` |
| Tabla — columna "Nombre (ES/EN)" | display | `name_es`, `name_en` |
| Tabla — columna "Slug" | display | `slug` |
| Tabla — columna "Estado" | badge | `is_published` ? "Publicada" : "Borrador" |
| Tabla — link **"Editar"** | link | `/admin/collections/[id]` |
| Empty state | display | "Todavía no hay colecciones" |

### 2.5 `/admin/collections/new` y `/admin/collections/[id]`

Form (`collection-form.tsx`):

| Campo | Tipo | Validación |
|---|---|---|
| `name_es` | text required | min 1, max 120 |
| `name_en` | text required | min 1, max 120 |
| `slug` | text opcional | max 80 — autogenerado de `name_es` si vacío |
| `description_es` | textarea | max 2000 |
| `description_en` | textarea | max 2000 |
| `cover_image_url` | url opcional | URL válida |
| `display_order` | number ≥0 | default 0 |
| `is_published` | checkbox | default `true` |

| Botón | Acción |
|---|---|
| **"Cancelar"** | `router.back()` |
| **"Crear colección"** / **"Guardar cambios"** | Server Action `createCollection` / `updateCollection` |
| **"Eliminar"** (solo edit) | Abre Dialog → server action `deleteCollection` |

**Server Actions:** `app/admin/collections/actions.ts`
- `createCollection(formData)` — Zod + `requireArtist()` + insert + `revalidatePath('/admin/collections')` + `redirect`
- `updateCollection(id, formData)` — idem + `.eq('id', id).eq('artist_id', artist.id)` (doble defensa)
- `deleteCollection(id)` — idem

### 2.6 `/admin/exhibitions` (mismo patrón que colecciones)

Form (`exhibition-form.tsx`) — campos: `title*`, `type` (exhibition/press/collaboration), `venue`, `city`, `country`, `start_date`, `end_date`, `description_es/_en`, `image_url`, `external_url`, `display_order`.

**Server Actions:** `app/admin/exhibitions/actions.ts` — `createExhibition`, `updateExhibition`, `deleteExhibition`.

### 2.7 `/admin/works`

| Elemento | Tipo | Acción |
|---|---|---|
| Botón **"Nueva obra"** | link | `/admin/works/new` |
| Card de obra | link | `/admin/works/[id]` |
| Card — badge "Borrador" | display | si `!is_published` |
| Card — badge "Certificada" | display | si `is_certified` (Fase 4) |
| Card — badge de status | display | available / sold / reserved / private |

### 2.8 `/admin/works/new` y `/admin/works/[id]`

Form (`work-form.tsx`) — secciones:

**Imagen principal**
- `<input type="file" name="primary_image">` (jpg/png/webp/avif, máx 10 MB)
- Preview en cliente con `URL.createObjectURL`
- Hidden `primary_image_url` mantiene URL existente si no se sube nuevo archivo

**Metadatos**
| Campo | Tipo | Validación |
|---|---|---|
| `title_es` | text required | max 160 |
| `title_en` | text | max 160 |
| `year` | number required | 1900-2100 |
| `technique` | text | max 160 |
| `collection_id` | select | de las colecciones del artista (puede ser "Sin colección") |
| `width_cm`, `height_cm`, `depth_cm` | number ≥0 | — |
| `edition_number`, `edition_total` | number ≥1 | check `total ≥ number` |
| `status` | select | available / sold / reserved / private |
| `price_usd` | number ≥0 | — |
| `slug` | text opcional | autogenerado de `title_es` |
| `description_es`, `description_en` | textarea | max 4000 |
| `inspiration` | textarea | max 2000 |
| `is_published` | checkbox | default `false` |

**Server Actions:** `app/admin/works/actions.ts`
- `uploadPrimaryImage(supabase, artistSlug, workSlug, file)` — helper interno: sube a `works/<artistSlug>/<workSlug>/primary-<ts>.<ext>` y devuelve `publicUrl`
- `createWork(formData)` — Zod + Storage upload + insert + redirect
- `updateWork(id, formData)` — Zod + Storage upload (opcional) + update con `.eq('artist_id')`
- `deleteWork(id)` — delete con `.eq('artist_id')`. **Nota: NO borra las imágenes de Storage** (cleanup pendiente para iteración de pulido)

---

## 3. Server Actions — inventario completo

| Archivo | Función | Tabla afectada |
|---|---|---|
| `app/admin/(public)/login/actions.ts` | `signInWithPassword` | (auth) |
| `app/admin/collections/actions.ts` | `createCollection`, `updateCollection`, `deleteCollection`, `setCollectionCover(collectionId, imageUrl)` | `collections` — `setCollectionCover` se llama desde `work-form.tsx` (elegí una colección en un `<select>`, usa la imagen principal de la obra como portada). Solo visible si la obra ya tiene imagen guardada. |
| `app/admin/exhibitions/actions.ts` | `createExhibition`, `updateExhibition`, `deleteExhibition` | `exhibitions` |
| `app/admin/works/actions.ts` | `createWork`, `updateWork`, `deleteWork`, `certifyWork`, `revokeCertification` (+ `uploadPrimaryImage` helper) | `works` + storage `works` |
| `app/admin/settings/actions.ts` | `generateKeypair` | `artists` (public_key, private_key_encrypted) — usa admin client + invalida certificados previos si era regeneración |
| `app/admin/owners/actions.ts` | `createOwner`, `updateOwner`, `deleteOwner` | `owners` (admin client; valida pertenencia vía ownership_records) |
| `app/admin/transfers/actions.ts` | `transferWork` | `owners` (crea/reusa), `ownership_records` (cierra actual + crea nuevo firmado Ed25519), email opcional |
| `app/[locale]/[artist]/contacto/actions.ts` | `submitInquiry` | `inquiries` (insert público con admin client) |
| `app/aliados/[token]/actions.ts` | `requestAllyPackage(token, formData)` — re-valida el token, Zod, máx. 3 solicitudes/24 h por aliado, inserta y avisa por email al artista | `ally_requests` (admin client) |
| `app/brief/actions.ts` | `submitBrief(input)` — Zod + `checkBrief` (valida ids, opciones, largos y obligatorias contra `lib/brief/questions.ts`), honeypot, máx. 5/24 h por correo, inserta y avisa por email al artista (no-op sin `RESEND_API_KEY`) | `briefs` (admin client) |
| `app/admin/(protected)/briefs/actions.ts` | `setBriefStatus(id, status)` — siempre `.eq('artist_id')` | `briefs` (vía `requireArtist().db`) |
| `app/admin/(protected)/allies/actions.ts` | `createAlly`, `updateAlly`, `toggleAllyActive`, `regenerateAllyLink`, `setAllyRequestStatus` | `allies`, `ally_requests` (vía `requireArtist().db`, siempre `.eq('artist_id')`) |

---

## 4. Modelo de datos

### 4.1 Tablas Postgres

| Tabla | FK clave | RLS | Notas |
|---|---|---|---|
| `artists` | `owner_user_id → auth.users` | ✅ | Multi-tenant raíz. Perfil público de lectura. |
| `collections` | `artist_id → artists` | ✅ | Lectura: `is_published OR is_artist_owner`. Escritura: owner. |
| `works` | `artist_id`, `collection_id` | ✅ | Misma policy que colecciones. Indices en `(artist_id, is_published)`. |
| `tokens` | `work_id`, `artist_id` | ✅ | NFC/QR. Solo owner. |
| `owners` | — | ✅ (sin policies → bloqueado) | Coleccionistas. Acceso vía service_role server-side. |
| `ownership_records` | `work_id`, `owner_id` | ✅ | Select: owner del work. |
| `verifications` | `token_id`, `work_id` | ✅ | Log de escaneos. Solo owner. |
| `exhibitions` | `artist_id` | ✅ | Lectura pública total. |
| `inquiries` | `artist_id` | ✅ | Insert público (form contacto). Select solo owner. |
| `allies` | `artist_id` | ✅ | Aliados invitados al Círculo. `token` único (43 chars base64url), `commission_pct` por aliado (default 15), `is_active`, `visit_count`/`last_seen_at`. **Sin policies públicas** — la página pública accede con service_role tras validar el token. Solo owner. |
| `briefs` | `artist_id` | ✅ | Envíos del formulario `/brief`. `answers jsonb` (claves = ids de `lib/brief/questions.ts`) + `name`/`brand`/`email` denormalizados para listar; `status` new/reviewed/archived. **Sin policies públicas** (insert por server action con service_role). Solo owner. |
| `pel_requests` | `artist_id` | ✅ | Solicitudes de `/pel/` (piezas/merch). `payload jsonb` con la solicitud completa + `name/email/phone/collection/piece/lang` denormalizados; `status` new/contacted/archived. **Sin policies públicas** (insert vía `/api/pel/request`). Solo owner. Las tablas del ecosistema de chips (`chips`, `penguins`, `taps`, `claim_tickets`, `arrival_seq`, `baptise()`) están en `backend/schema.sql` del traspaso y NO se han creado (Fase 3) |
| `ally_requests` | `ally_id`, `artist_id` | ✅ | Solicitudes de paquete gráfico (`items[]`, dirección, estado pending/sent/cancelled). Solo owner; el insert público va por servidor. |

### 4.2 Helpers SQL

- `public.is_artist_owner(target_artist_id uuid)` — SECURITY DEFINER, devuelve true si `auth.uid()` posee `target_artist_id`.
- `public.set_updated_at()` — trigger para `artists/collections/works`.
- `public.handle_new_user_link_artist()` — trigger en `auth.users` insert: si `email` matchea `artists.email` con `owner_user_id=NULL`, lo vincula automáticamente.

### 4.3 RLS policies (resumen)

```
artists           SELECT public · UPDATE owner_user_id
collections       SELECT (is_published OR owner) · ALL owner
works             SELECT (is_published OR owner) · ALL owner
exhibitions       SELECT public · ALL owner
tokens            ALL owner
ownership_records SELECT owner-of-work
verifications     SELECT owner-of-work
inquiries         INSERT public · SELECT owner
owners            (sin policies → solo service_role)
```

### 4.4 Storage

- Bucket **`works`** — público de lectura, escritura por owner, tipos: jpeg/png/webp/avif, máx 10 MB.
- Path convention: `<artist_slug>/<work_slug>/<file>`.
- 4 policies: select public, insert/update/delete del owner verificando `storage.foldername(name)[1] = artist.slug`.

---

## 5. Librerías propias (`lib/`)

| Archivo | Export | Uso |
|---|---|---|
| `lib/supabase/client.ts` | `createClient()` | Client Components |
| `lib/supabase/server.ts` | `createClient()` async | Server Components, Server Actions, Route Handlers |
| `lib/supabase/admin.ts` | `createAdminClient()` | service_role (salta RLS). Solo server. |
| `lib/supabase/proxy.ts` | `updateSession(req)` | Helper de `proxy.ts` raíz |
| `lib/supabase/database.types.ts` | `Database` | Tipos generados desde el schema (`supabase gen types`) |
| `lib/admin/get-artist.ts` | `requireArtist()` | Helper obligatorio para queries del admin: devuelve `{ supabase, db, artist, userId }` o redirige. `db` es el cliente admin (service role), gateado por esta función, para que las mutaciones del equipo co-admin (allowlist `ADMIN_TEAM` en el mismo archivo) puedan saltar RLS sin ser `owner_user_id` |
| `lib/utils/slug.ts` | `slugify(string)` | Genera slug URL-safe quitando diacríticos |
| `lib/utils.ts` (shadcn) | `cn(...classes)` | Merge de clases Tailwind |
| `lib/i18n/routing.ts` | `routing` | `defineRouting` next-intl: locales ES/EN, default ES, `localePrefix: "always"` |
| `lib/i18n/navigation.ts` | `Link`, `redirect`, `usePathname`, `useRouter`, `getPathname` | Wrappers de Next que respetan el locale activo |
| `lib/i18n/request.ts` | `default getRequestConfig` | Carga messages por locale en server (config file de next-intl plugin) |
| `lib/public/artist-data.ts` | `getArtistBySlug`, `getArtistCollections`, `getCollectionBySlug`, `getArtistWorks`, `getWorkBySlug`, `getArtistExhibitions` | Data layer del sitio público con `cache()` de React. Lee con anon key (RLS filtra). |
| `lib/crypto/canonical.ts` | `canonicalize(value)` | Canonical JSON con claves ordenadas alfabéticamente (firma reproducible) |
| `lib/crypto/encryption.ts` | `encryptSecret`, `decryptSecret` | AES-256-GCM con `MASTER_ENCRYPTION_KEY` (env). Formato envelope: `base64(iv \|\| tag \|\| ciphertext)`. Dev key derivada vía SHA-256 si empieza con "dev-only" |
| `lib/crypto/keys.ts` | `generateArtistKeypair`, `signWithArtist`, `verifyArtistSignature`, `isPlaceholderKey`, `bytesToHex`, `hexToBytes` | Ed25519 vía @noble/ed25519 v3 (sha512 hook con @noble/hashes). Public hex, private encriptada |
| `lib/crypto/certificate.ts` | `buildPayload`, `hashPayload`, `signPayload`, `verifyPayload`, `hashImageFromUrl`, `CERTIFICATE_VERSION` | Payload v1.0 → canonical JSON → SHA-256 → firma Ed25519 |
| `lib/crypto/ownership.ts` | `buildOwnershipPayload`, `signOwnership`, `verifyOwnership`, `OWNERSHIP_VERSION` | Firma Ed25519 del registro de transferencia de propiedad |
| `lib/email/client.ts` | `sendEmail({to, subject, html, text, replyTo})` | Wrapper Resend. No-op + log si `RESEND_API_KEY` no configurada |
| `lib/email/templates/transfer.ts` | `buildTransferEmail(input)` | HTML + texto plano para notificación de transferencia |
| `lib/payments/instructions.ts` | `PAY_METHODS`, `payMethodLabel`, `paymentInstructions`, `GERARDO_PAYMENT_DETAILS` | Métodos de pago manual del checkout (pago móvil, transferencia/Zelle, Binance, efectivo) + instrucciones que ve el comprador en `/tienda/gracias`. **`GERARDO_PAYMENT_DETAILS` está vacío** — mientras no se cargue (teléfono Pago Móvil, banco, Zelle, Binance Pay ID), el checkout muestra "te enviamos los datos por correo" en vez de los datos reales |
| `lib/admin/compress-image.ts` | `compressImage(file, level)`, `COMPRESSION_LEVELS`, `MAX_REQUEST_BYTES`, `formatMB` | Reduce fotos en el navegador (WebP ≤ 2000/1600/1280 px) para no pasar el tope de 4,5 MB por petición de Vercel. Solo cliente. Lo usa `work-form.tsx` |
| `lib/brief/questions.ts` | `BRIEF_SECTIONS`, `BRIEF_QUESTIONS`, `checkBrief`, `briefAsText`, `isEmail`, `isAnswered` | Definición única del brief: la usan el form (cliente), `submitBrief` (servidor) y el admin. Cambiar una pregunta = editar solo este archivo (las respuestas viejas conservan su clave en `answers`) |
| `lib/crypto/sun.ts` | — | ⚪ Fase 7: verificación SUN para NTAG424 DNA |

---

## 6. Componentes (`components/`)

### 6.1 UI base (shadcn `base-nova`)
`button`, `input`, `label`, `textarea`, `card`, `table`, `dialog`, `select`, `sonner`, `badge`, `separator`, `dropdown-menu`.

**Importante:** preset `base-nova` usa `@base-ui/react` (no Radix). **No soporta `asChild`**. Patrón canónico: `buttonVariants()` sobre `<Link>` o `<DialogTrigger>` directamente.

### 6.2 Propios

| Archivo | Tipo | Uso |
|---|---|---|
| `components/admin/sidebar.tsx` | client | Nav lateral del admin con estado activo |
| `components/public/artist-nav.tsx` | client | Header sticky del sitio público con menú mobile + switcher ES/EN |
| `components/public/artist-footer.tsx` | server | Footer con email, instagram, "powered by Innova" |
| `components/public/artwork-frame.tsx` | client | `ArtworkFrame`: marco de obra que toma la proporción real de la imagen al cargar (`naturalWidth/naturalHeight`) → la obra cubre todo el marco sin bandas ni recortes. `maxHeight` opcional (p. ej. `"75svh"`, `"var(--frame-h)"`) achica el ancho para que la obra entre completa en esa altura. `children` = overlays (marca de agua, etiquetas). Usado en home (hero + obra reciente), ficha de obra, `WorkLightbox`, colecciones/[slug], tienda, bóveda y objetos privados |
| `components/certificate/` | ⚪ | Fase 4 |
| `app/[locale]/[artist]/obra/[slug]/work-lightbox.tsx` | client | `WorkLightbox`: galería con visor emergente (zoom rueda/pellizco/doble clic, arrastrar, navegación ‹›, cerrar con Esc/fondo). `layout="strip"` (tira miniaturas) o `"grid"` (grilla grande). Reemplaza los links `target="_blank"` a las imágenes adicionales de la ficha de obra |

---

## 7. Infraestructura

### 7.1 `proxy.ts` (raíz)
Next 16. **No es `middleware.ts`**. Compone dos middlewares:
- `/admin/*` → `updateSession()` de Supabase (refresca cookie + redirige a `/admin/login` si no hay user).
- `/api/*` y `/passport/*` → passthrough (cada handler maneja su auth).
- Resto → `createMiddleware(routing)` de next-intl (resuelve locale, redirige `/` a `/es`, etc.).
Matcher excluye `_next/static`, `_next/image`, assets, `favicon.ico`.

### 7.2 `next.config.ts`
- `images.remotePatterns`: `http://127.0.0.1:54321`, `http://localhost:54321`, `https://*.supabase.co`, `https://*.supabase.in`, `https://placehold.co`.
- `experimental.serverActions.bodySizeLimit: "12mb"` para upload de obras hasta 10 MB.
- Envuelto con `createNextIntlPlugin("./lib/i18n/request.ts")`.

### 7.3 `global.d.ts`
Tipado fuerte de mensajes next-intl: `t("home.discoverWork")` con autocompletado de claves desde `messages/es.json`.

### 7.4 Entornos
| Archivo | Cargado cuando | Apunta a |
|---|---|---|
| `.env.example` | nunca (doc) | placeholders |
| `.env.local` | dev (`pnpm dev`) | Supabase local Docker |
| `.env.production.local` | `pnpm build && pnpm start` o Vercel | Supabase cloud (`hyodqtztuieflzgkcfky`) |

### 7.5 Migraciones SQL
- `supabase/migrations/20260519151131_initial_schema.sql` — 9 tablas + RLS + storage + helpers + triggers `updated_at`
- `supabase/migrations/20260519152038_auto_link_artist_on_signup.sql` — trigger `auth.users` → `artists`
- `supabase/migrations/20260519204048_certificate_payload.sql` — agrega `works.certificate_payload jsonb` + `works_certified_idx`
- `supabase/migrations/20261008120000_briefs.sql` — tabla `briefs` + RLS solo owner (aplicada a `hyodqtztuieflzgkcfky` el 2026-10-08 con el MCP `supabase`, ref confirmado antes)
- `supabase/migrations/20261020120000_pel_requests.sql` — tabla `pel_requests` + RLS solo owner (aplicada a `hyodqtztuieflzgkcfky` el 2026-10-20 con el MCP `supabase`, ref confirmado antes)
- `supabase/seed.sql` — Gerardo + 4 colecciones + 4 exhibiciones (datos de muestra)

### 7.6 Scripts de administración (`scripts/`)

| Script | Uso |
|---|---|
| `scripts/gce-grant-access.mjs` | Da acceso admin a un correo puntual: `node scripts/gce-grant-access.mjs correo@dominio.com`. Crea el usuario en Supabase Auth prod si no existe y lo setea como `owner_user_id` del artista `gerardo-campos`. |
| `scripts/gce-probe.mjs` | Diagnóstico: imprime artist, columnas de `works`, conteo de obras y buckets de Storage contra prod. Solo lectura. |
| `scripts/gce-load-works.mjs` | Carga obras a Supabase prod desde carpetas numeradas en `Downloads\Gerardo Campos - Fotos Tienda`: portada = archivo `-Editar` (o el primero), resto = galería, sube a bucket `works/gerardo-campos/obra-NN/...`, inserta work despublicado sin precio (placeholder). Idempotente por slug. `--dry` solo muestra el plan. |
| `scripts/gce-replace-covers.mjs` | Reemplaza `primary_image_url` de obras ya cargadas con una tanda nueva de fotos re-editadas (mismo número de foto, distinto retoque), y agrega fotos sueltas a `additional_images` vía un mapa hardcodeado número-de-foto→obra-NN. Pensado para tandas puntuales de "cambios de fotos" del estudio — el mapa se edita a mano cada vez. `--dry` solo muestra el plan. |
| `scripts/classify-newage-photos.py`, `scripts/match-newage.py`, `scripts/match-individual.py`, `scripts/group-paintings.py`, `scripts/group-paintings2.py`, `scripts/calibrate-grouping.py` | Pipeline de catalogación de las fotos crudas de la colección New Age: clasifican, agrupan por obra y calibran el agrupamiento antes de subir. Trabajan sobre carpetas locales (`C:\temp\gce-photos` y similares), no tocan Supabase. |
| `scripts/extract-and-contact-sheet.py`, `scripts/heroes-overview.py`, `scripts/render-preview-pdf.py` | Generan contact sheets / overview / PDF de preview para revisar visualmente el resultado de la catalogación antes de publicar. |
| `scripts/copy-newage-catalog.py` | Copia el catálogo final ya agrupado a `public/brand/gerardo-campos/obras-new-age/`. |

### 7.7 Servicios locales (cuando `supabase start`)
| Servicio | URL |
|---|---|
| API REST/Auth/Storage | http://127.0.0.1:54321 |
| Studio (GUI) | http://127.0.0.1:54323 |
| Mailpit (emails dev) | http://127.0.0.1:54324 |
| Postgres directo | postgresql://postgres:postgres@127.0.0.1:54322/postgres |

---

## 8. Cambio diario — registro

> Cada fase agrega entrada acá con el commit y los nodos nuevos.

- **2026-12-20 · Portadas de series llenan su ventana** — Pedido del usuario (captura de `/colecciones`): las imágenes de las tarjetas no estaban proporcionadas a la ventana. Las obras de respaldo se veían chicas sobre blanco (`object-contain` + `p-3`) y las portadas cargadas se recortaban desde arriba (`object-top`). Ahora todas las portadas usan `object-cover object-center` y llenan la ventana completa (4:3, 16:9 destacada) en `colecciones/page.tsx`; lo mismo en el bloque "01 · Series" del home (3:4, sin el fondo `#2A2A2A` ni `p-4`, que no es de la paleta). `seriesCover().isWork` queda sin uso visual. Riesgo: en fotos verticales se recortan bordes arriba/abajo; si alguna serie necesita otro encuadre, se ajusta cambiando su portada en el admin.
- **2026-12-12 · Penguin: foto en alta en "Colección viva" + auditoría de imágenes** — Reporte de Gerardo: el pingüino "Árbol de la Vida y la energía del Feng Shui" se veía pixelado en `/penguin`. Causa: la tarjeta usa la `photo` que publica el sitio de Rafael (`obras/<id>.json`, miniatura JPEG de 180×240 ≈ 12 KB) estirada a 300 px de alto con `object-cover`. Fix en `penguin/page.tsx`: si la pieza existe en el portal con el mismo título (comparación sin acentos/mayúsculas, `normTitle`), la tarjeta usa su `primary_image_url` (1493×2000, ya con fondo blanco infinito) con `object-contain` sobre blanco; si no, cae a la miniatura. Auditoría (222 imágenes de 84 páginas públicas): todas las fotos de obras ≥1080 px de lado; las únicas por debajo son los logos de colaboraciones (Fospuca 183 px, etc.; pendiente de material de Gerardo) y la miniatura de Penguin. Riesgo: si cambia el título en uno de los dos sitios, la tarjeta vuelve a la miniatura.
- **2026-12-12 · Marcos de obra adaptados a cada pieza (web y mobile)** — Pedido del usuario: cuando se muestra una obra del catálogo, el marco se adapta al tamaño de la pieza y la imagen lo cubre entero sin tapar/recortar la obra. Nuevo `components/public/artwork-frame.tsx` (`ArtworkFrame`). Se reemplazan los recuadros de proporción fija (`aspect-square`, `aspect-[3/4]`, alto fijo del hero) con `object-contain` + padding (que dejaban bandas) u `object-cover` (bóveda, que recortaba). Grillas de obras pasan a mosaico con CSS columns (`columns-1 sm:columns-2 lg:columns-3` + `break-inside-avoid`) para que cada tarjeta tenga el alto de su obra. `WorkLightbox`: la tira de miniaturas usa alto fijo y ancho según la obra; la grilla grande usa `ArtworkFrame`; en el visor emergente la imagen ocupa todo el área disponible (antes las imágenes chicas no se ampliaban). Sin cambios en las portadas de series (`colecciones/page.tsx`, bloque Series del home). Riesgo: antes de cargar la imagen el marco usa 4:5 y se ajusta al cargar (pequeño salto de layout); se resolvería guardando ancho/alto de las imágenes en la base.
- **2026-11-14 · Fix: el admin se caía al publicar obras ("Algo se rompió")** — Reporte de Prato (WhatsApp): al guardar obras nuevas el servidor "se cae" y pierde lo cargado; pidió un caché. Causas (dos, encadenadas): (1) `createWork`/`updateWork` reciben foto principal + galería en UNA petición y Vercel rechaza >4,5 MB con `413 FUNCTION_PAYLOAD_TOO_LARGE` (probado en producción: 1 MB pasa, 5 MB da 413; el `bodySizeLimit: 12mb` de `next.config.ts` no lo sube) — fotos de cámara de varios MB c/u lo superan siempre; (2) el 413 llegaba al `app/error.tsx` público y tiraba la página, y además `<form action={fn}>` de React 19 vaciaba los campos al terminar la función, así que un error de validación también borraba todo. Arreglo en `work-form.tsx`: `onSubmit` en vez de `action` (no se vacían campos); fotos reducidas en el navegador con `lib/admin/compress-image.ts` (3 niveles, el primero que quepa en 4 MB; si ni así cabe, aviso claro y NO se envía); `try/catch` alrededor de la acción (re-lanza `NEXT_REDIRECT`) para que un fallo salga como mensaje junto al formulario; borrador de texto en `localStorage` (`gce-work-draft:new`, 48 h, solo obras nuevas, se restaura solo y se borra al guardar bien) — el "caché" que pidió Prato; y `app/admin/(protected)/error.tsx`. **Probado en dev** con una página temporal (ya borrada): 3 fotos de 11,6 MB (35 MB) salieron como WebP, 1,97 MB en total; error del servidor y excepción no borran los campos ni muestran la pantalla de error; el borrador sobrevive a recargar. **No probado:** el flujo completo contra producción con el admin real (requiere login) ni el aviso Toast (`<Toaster />` del layout). Pendiente: lo mismo puede afectar `settings/profile-form.tsx` (firma) y `works/import/import-form.tsx` si suben archivos grandes — no se tocaron. Convención nueva en `BEST_PRACTICES.md` 6.11.
- **2026-11-10 · Colección de Objetos de Diseño Privados (`/objetos-privados`)** — Requerimiento 1 de Prato: nueva sección para agrupar y mostrar obras intervenidas por Gerardo que ya tienen dueño. Decisión: no es una tabla ni un flag nuevo, sino una colección normal de la base con slug fijo `objetos-de-diseno-privados` + ruta propia (`app/[locale]/[artist]/objetos-privados/page.tsx`, constantes en `lib/public/private-collection.ts`), para que el equipo cargue obras con el admin de siempre. Cambios: `colecciones/page.tsx` apunta la tarjeta a la ruta propia; `colecciones/[slug]/page.tsx` redirige ese slug; `obra/[slug]/page.tsx` — si la obra es de esta colección no ofrece comprar ni consultar precio (aunque tenga `is_for_sale`), muestra "Esta pieza ya tiene dueño" y un botón a la colección. Privacidad: no se expone el propietario (la página no lee `owners`/`ownership_records`). **Creada en producción el 2026-11-10 (sin publicar, `display_order` 10, id `76c57ff2-740b-4814-9207-ef65968f6acb`).** **Pendiente:** cargar las obras desde `/admin/works` y recién entonces publicar la colección; textos finales de Gerardo (descripción). Nota: `work-lightbox.tsx` tiene un error de eslint `react-hooks/refs` anterior a este cambio.
- **2026-10-20 · Penguin Endless Love embebido en el portal (Fases 1 y 2 del traspaso de Rafael)** — Decisiones del usuario: espacio propio dentro del portal, estética propia de Penguin, misma base de datos, código de Rafael intacto, chips reales (Fase 3) cuando haya dominio propio. Se copió `fuente/` del zip a `public/pel/` y solo se tocó: (1) los 4 HTML — importmap de Three.js apunta a `/pel/vendor/three/` (Three 0.160.0 + GLTFLoader/BufferGeometryUtils/SkeletonUtils vendorizados, licencia MIT incluida) en vez de jsDelivr; (2) `js/main.js` — `FORM_ENDPOINT` pasa de FormSubmit a `/api/pel/request`. **Infra:** `next.config.ts` parte el CSP — el global ahora excluye `/pel/` (`/((?!pel/).*)`) y `/pel/*` lleva uno propio que permite `fonts.googleapis.com`/`fonts.gstatic.com`, `blob:` y `data:`; más `X-Robots-Tag: noindex` y caché para `models/` e `img/`. `proxy.ts` agrega `pel/.*` al matcher de exclusión (si no, next-intl redirige `/pel/index.html` a `/es/pel/...`). **Probado en dev:** las 4 páginas cargan sin errores de consola bajo el CSP, 3D y fuentes OK, la isla muestra los 17 pingüinos de demo, el endpoint valida (400 con datos malos) y la solicitud real del configurador pasa la validación (500 solo porque la base local está apagada). **Pendiente / decisiones abiertas:** (a) NO está indexado ni enlazado desde el portal hasta el lanzamiento — faltan precios, dominio, textos, fotos reales, privacidad/términos, WhatsApp (ver `penguin-endless-love.md` sección 6); (b) Fase 3: crear las tablas de `backend/schema.sql`, pasar `verify`/`claim` a Route Handlers, claves SDM, SMTP, lector y pruebas iPhone/Android; (c) **Desplegado y verificado en producción 2026-10-20 (`4be1261`):** las 4 páginas 200, CSP y `noindex` correctos, modelo `.glb` con su content-type, `/api/pel/request` valida, y un envío real desde la UI quedó guardado en `pel_requests` (queda 1 fila de prueba "PRUEBA BORRAR", id `78a09c1e-56eb-48cb-b432-5f6ca2f908bf`; el usuario rechazó que la borrara, pendiente). (c) la URL del chip (`/pel/p.html?e=..&c=..`) queda grabada en el chip: decidir dominio antes de programar; (d) el sitio de Rafael sigue vivo en `penguin-endless-love.vercel.app` y su repo (`RalphaL96/penguin-endless-love`) — cualquier cambio suyo hay que re-copiarlo a `public/pel/` reaplicando los 2 parches de arriba; (e) existe ya la página `/[locale]/[artist]/penguin` (sub-marca con assets en `public/brand/penguin/`), distinta de este sitio: no se tocó.

- **2026-10-08 · Brief estratégico no listado (`/brief`)** — Pedido de Ova: llevar el formulario "Brief Estratégico GCE" (HTML autónomo que vivía como artifact) al sitio de Gerardo con su estética, en un link que NO se vea en la web y se pueda adjuntar a un PDF. Se portó a Next con las mismas 10 secciones/30 preguntas (copy intacto) y la identidad de BRAND.md (Anton + Satoshi, `#101820`/teal, esquina `gce-badge`, sin colores nuevos). Piezas: ruta `app/brief/{page,brief-form,actions}.tsx|ts`, `lib/brief/questions.ts`, tabla `briefs` (migración `20261008120000`), `/admin/briefs` (+ "Briefs" en el sidebar) y tipos a mano en `database.types.ts`. **Cómo queda oculto:** sin links desde ningún componente, fuera del sitemap, `robots.ts` lo desautoriza, `X-Robots-Tag: noindex, nofollow, noarchive` y `robots: noindex` en metadata; `proxy.ts` lo deja pasar sin locale. **Diferencias con el original:** el original guardaba en la base del artifact (`briefs/<uid>`, un doc por usuario de claude.ai) — acá cada envío es una fila nueva (no hay login) con anti-spam (honeypot + 5/24 h por correo); la validación corre también en el servidor (el original solo en el navegador); el panel "Solo visible para el estudio" pasó a `/admin/briefs`. **Probado en dev** (base local apagada): validación marca las 7 obligatorias a la vez, sin desborde a 375 px, borrador se restaura al recargar, y el plan B por WhatsApp aparece si falla el guardado. **Verificado en producción (2026-10-08, `81f3d63`):** 200 con `noindex`, fuera de sitemap y home, envío real guardado con las 30 respuestas (queda 1 fila de prueba "PRUEBA BORRAR" en `briefs`, id `6761aa3b-57a7-4561-b905-78071a623529`, pendiente de borrar). **Pendiente:** `RESEND_API_KEY` sigue sin configurar, así que el aviso por email al estudio es no-op y los briefs se ven solo en `/admin/briefs`.
- **2026-05-19 · Fase 0** (`fb81dc6`) — Setup Next 16 + Tailwind 4 + shadcn `base-nova` + Supabase local + estructura de carpetas + `.env.example`.
- **2026-05-19 · Fase 1** (`7c8b9cb`) — Schema 9 tablas + RLS + storage bucket + helpers SQL + trigger auto-link + clientes Supabase (4) + `proxy.ts` + auth magic link + `/admin/login` + `/admin/layout` + `/admin` dashboard.
- **2026-05-19 · Fase 2.A** (`5b436b1`) — Tipos generados + `requireArtist()` + slugify + sidebar admin + Sonner + 12 componentes shadcn + CRUD Colecciones completo.
- **2026-05-19 · Fase 2.B** (`d21c4f6`) — CRUD Exhibiciones + CRUD Obras con upload a Storage + `remotePatterns` para imágenes.
- **2026-05-19 · Docs** (`12287a6`) — `docs/MAP.md`, `docs/STATUS.md`, `docs/BEST_PRACTICES.md` + regla de mantenimiento en `AGENTS.md`.
- **2026-05-19 · Fase 3** (`c1d816b`) — Sitio público bilingüe: `next-intl` 4 wiring (`routing.ts`, `request.ts`, `navigation.ts`, plugin en `next.config.ts`, `global.d.ts`), `proxy.ts` componiendo intl + auth, layouts `[locale]` y `[locale]/[artist]`, páginas Home + Colecciones + Detalle de colección + Obra + Sobre + Contacto, `ArtistNav` con switcher ES/EN, `ArtistFooter`, data layer `lib/public/artist-data.ts`, root redirect, `robots.ts`, `sitemap.ts`, `generateMetadata` por página con OpenGraph.
- **2026-05-19 · Fase 4** (`9d1a96d`) — Certificación criptográfica: módulos en `lib/crypto/` (canonical, encryption AES-256-GCM, keys Ed25519, certificate payload v1.0), migración `certificate_payload jsonb`, `/admin/settings` con generación/regeneración de claves, botón "Certificar" en `/admin/works/[id]` con `certifyWork` + `revokeCertification`, endpoint `/api/verify`, página `/passport/[artist]/[work]` (premium, no localizada, robots:noindex) que reverifica firma y logea verification con IP hasheada.
- **2026-05-19 · Fase 5** (`eef623d`) — Transferencias y propietarios: `lib/crypto/ownership.ts` con payload v1.0 firmado, `lib/email/` wrapper Resend + template HTML/texto, CRUD `/admin/owners`, `/admin/transfers` (tabla con propietario actual) + `/admin/transfers/[workId]` (form de transferencia con elegir existente o crear inline + historial). Server action `transferWork` cierra ownership previo, crea/reusa owner, firma nuevo registro y opcionalmente envía email al coleccionista con link al certificado. Sidebar admin habilita Coleccionistas y Transferencias.
- **2026-05-19 · ADDENDUM_01** (`102cff4`) — Schema extendido (events, reservations, newsletter_subscribers, orders, columnas price_display/is_for_sale/stock en works, partner/is_featured en exhibitions, RPC `create_reservation`). Rename `/sobre` → `/historia` con permanentRedirect. Nueva `/trabajos` (colaboraciones + prensa + featured). Nav del sitio público actualizado a 7 items. Messages ES/EN con namespaces: `works_section`, `events`, `shop`, `certificates_section`. Tipos regenerados.
- **2026-05-19 · Fase 8** (`25f184d`) — Eventos y reservas: páginas públicas `/eventos`, `/eventos/[slug]` con `ReservationForm` (client). `POST /api/reservations` con RPC atómica. Cron `/api/cron/post-event-emails` (vercel.json schedule "0 10 * * *", protegido por `CRON_SECRET`). Admin `/admin/events` CRUD + `/admin/events/[id]/reservations` con filtros + export CSV (`/api/admin/reservations.csv`). `lib/utils/reservation-code.ts` con alfabeto sin confundibles. Templates `buildReservationEmail` (con ICS adjunto) + `buildPostEventEmail` (con cupón opcional). Stub `/admin/orders`.
- **2026-05-19 · Fase 9** (`5f1bc13`) — Tienda + checkout sin pasarela: `lib/payments/` con adapter pattern (`ManualPaymentProvider` activo, stubs `.disabled` para Stripe/Binance, `post-payment.ts` con hooks no ejecutados). `lib/public/shop-data.ts`, `lib/public/cart.ts` (useSyncExternalStore + localStorage, SSR-safe). Páginas `/tienda` (catálogo según `price_display`), `/tienda/checkout` (form + resumen sticky), `/tienda/gracias`. `AddToCartButton`, `CartPanel` (drawer lateral). Server action `submitCheckout` crea N orders + envía 2 emails (artist + comprador). `/certificados` placeholder.
- **2026-05-19 · Fase 10** (`09d5162` + `2f5de1d`) — PWA con Serwist: `app/sw.ts` con tres estrategias (NetworkFirst admin/auth · StaleWhileRevalidate público · default Serwist resto). `app/manifest.ts` dinámico, 5 iconos placeholder en `public/icons/`. `InstallPwaBanner` con persistencia de dismiss + iOS hint. `app/layout.tsx` con `themeColor`, `viewport`, `appleWebApp`. Script `build` cambiado a `next build --webpack` (Serwist no soporta Turbopack).
- **2026-05-19 · Fase 6 (deploy-ready)** — Hardening: CSP + HSTS + X-Frame-Options + Referrer-Policy + Permissions-Policy globales en `next.config.ts`. `X-Robots-Tag: noindex` para `/admin/*`. `app/not-found.tsx` y `app/error.tsx` globales. `/admin/settings` con `ProfileForm` editable completo (bio, taglines, color, instagram, firma). `QuickToggles` en `/admin/works/[id]` (publicar/despublicar + en-tienda/fuera-tienda). Server actions nuevos: `updateProfile`, `togglePublished`, `toggleForSale`. `lib/utils/image-loader.ts` con `supabaseImageLoader` custom. Secretos reales generados en `.env.production.local` (`MASTER_ENCRYPTION_KEY`, `CRON_SECRET`). `DEPLOYMENT.md` paso a paso completo. `supabase/cloud-dump.sql` consolidado (657 líneas) para Studio SQL editor del cloud. ESLint excluye artifacts Serwist.
- **2026-07-14 · Auth equipo co-admin** — Login pasa de magic link a email+contraseña (`signInWithPassword`, reemplaza `sendMagicLink`). `requireArtist()` agrega allowlist `ADMIN_TEAM` (correo → slug de artista) para que varias personas administren el mismo estudio sin ser `owner_user_id`, y devuelve también `db` (cliente admin) para que esas mutaciones salten RLS de forma controlada. `/admin/works/*` migrado a usar `db` en vez de `supabase` para lecturas/escrituras. `createWork`/`updateWork` derivan `price_display`/`is_for_sale` automáticamente desde precio + estado (antes había que setearlos aparte). Scripts `scripts/gce-grant-access.mjs`, `scripts/gce-probe.mjs` (ver 7.6). Los 3 co-admins ya están dados de alta en prod (creados con un script de un solo uso que tenía contraseñas hardcodeadas — se descartó sin commitear tras detectarlo; contraseñas pendientes de rotar).
- **2026-07-14 · Checkout: métodos de pago manuales** — `submitCheckout` (`tienda/checkout/actions.ts`) suma `buyer_id` (cédula), `payment_method` (enum: pago_movil/transferencia_zelle/binance/efectivo vía `lib/payments/instructions.ts`) y `notes`; genera `orderRef` corto (`GC-XXXXXXXX`) devuelto al cliente. `checkout-form.tsx` agrega selector de método + textarea de notas. `/tienda/gracias` ahora recibe `?m=<method>&order=<ref>` y muestra número de pedido + instrucciones de pago según el método (o el mensaje "te enviamos los datos por correo" si `GERARDO_PAYMENT_DETAILS` está vacío para ese método — pendiente cargar datos reales).
- **2026-07-14 · Limpieza visual + WorkLightbox** — Se quitan las rotaciones/perspectiva 3D decorativas (`rotate(-8deg)`, `perspective/rotateY/rotateX`) de firma, sellos y stickers en home, colecciones, historia, certificados, contacto, eventos, obra y passport — quedan rectas. Varias imágenes pasan de `object-cover` a `object-contain` (ya no recortan las obras). Nuevo componente `WorkLightbox` (ver sección 6.2) reemplaza los grids de imágenes adicionales de la ficha de obra. Tarjeta de presentación recoloreada a turquesa oficial GCE (`tarjeta-01/02-turquesa.jpg`, generadas con `scripts/tarjeta-turquesa.py` a partir del kit fuente) reemplaza la versión anterior en `/contacto`.
- **2026-07-14 · Contenido: "A Gran Escala 2022" + colección New Age** — Nueva ruta estática `/a-gran-escala-2022` (11 obras hardcodeadas con ficha técnica completa, no depende de la DB — ver 1.1). 43 imágenes nuevas en `public/brand/gerardo-campos/obras-new-age/` catalogadas con el pipeline Python de 7.6. `scripts/gce-load-works.mjs` disponible para subir el resto del catálogo real (carpetas de `Downloads\Gerardo Campos - Fotos Tienda`) a producción como works despublicados/sin precio — pendiente completar título, precio y publicar cada uno desde `/admin/works`.
- **2026-07-14 · Reemplazo de portadas obra-01..obra-75** — Tanda de fotos re-editadas del estudio (vía Drive) aplicada a producción con `scripts/gce-replace-covers.mjs`: 54 portadas reemplazadas por su versión re-editada, obra-40 y obra-68 creadas con portada propia (antes pospuestas por `gce-load-works.mjs` al no tener `-Editar`), obra-57 corregida a una segunda edición, y 4 fotos sueltas agregadas a la galería de obra-01 y obra-50. Total 59 works en producción. Siguen sin portada 17 carpetas (`4,6,8,15,18,19,22,28,29,30,42,58,59,63,69,70,71`) — pendientes hasta que el estudio entregue su `-Editar`.
- **2026-07-31 (4) · Mosaico Instagram: fotos optimizadas** — Las 6 `HD-0X.jpg` venían directo de la cámara/render (2251×2813, 900KB-1.4MB c/u, ~7MB total) sin necesidad — el grid las muestra a lo sumo a 33-50vw. Redimensionadas a 1400px en el lado largo + recompresión JPEG calidad 82 con Pillow: quedan en 150-250KB c/u (~1.27MB total, -82%). Mismo contenido visual, sin pérdida perceptible.
- **2026-07-31 (3) · Mosaico Instagram: filas invertidas (pedido de Gerardo)** — Se intercambió el contenido HD-01↔04, HD-02↔05, HD-03↔06 (fila de abajo pasa arriba y viceversa). Orden final: 01 Penguin naranja/negro "HERMES", 02 "Maracaibo G.C.", 03 Penguin rojo/blanco pop art, 04 Penguin blanco/pedestal "Penguin Endless Love", 05 "Frida 'The Artist'" grid 3×3, 06 Skateboard "ojo".
- **2026-07-31 (2) · Mosaico Instagram: orden curado a mano** — El usuario mandó un mockup con el orden exacto que quería (las 6 fotos "sangran" levemente en los bordes entre sí, mismo render de galería 3D en distintos ángulos — no es una sola foto partida, pero en ese orden específico fluye visualmente). Orden final de `HD_TILES` en `page.tsx` (sin tocar código, solo el contenido de los 6 archivos): 01 Penguin blanco/pedestal "Penguin Endless Love", 02 "Frida 'The Artist'" grid 3×3 (corregido — la primera versión usaba otro archivo por error), 03 Skateboard "ojo" (Skateboard Art GC), 04 Penguin naranja/negro "HERMES", 05 "Maracaibo G.C." (cuadro enmarcado), 06 Penguin rojo/blanco pop art (Edición Interevenida).
- **2026-07-31 · Sacar filtro gris→color de las obras + mosaico Instagram renovado** — Se quita la clase `.brand-duotone` (filtro CSS `grayscale(1)→grayscale(0.4)` en hover, definida en `globals.css`) de las 11 imágenes que la usaban: home (destacadas, obras recientes, mosaico "Diario"), `/colecciones`, `/colecciones/[slug]` (portada + grid), `/trabajos`, `/eventos`, `/eventos/[slug]`, `/boveda`, carrito de tienda. Las obras ahora se ven siempre a color, sin estado gris inicial. La regla CSS en `globals.css` queda sin uso (no se borró, por si se reutiliza). Mosaico "04 · DIARIO" del home: las 6 fotos `HD-0X.webp` (genéricas del kit de marca) se reemplazan por `HD-0X.jpg` — 6 fotos reales de piezas/estudio que subió el usuario. Los `.webp` originales NO se tocaron — siguen en uso como fondo decorativo en `/colecciones`, `/trabajos`, `/eventos`, `/tienda`, `/contacto` y otro spot del home.
- **2026-07-27 (2) · Destacadas del home fijas + portada desde admin de obras** — El home ya no usa `collections.slice(0, 3)` para "Colecciones destacadas" (con Bóveda en `display_order=0` eso hubiese sacado a Caracas Futura/Love Art del todo) — ahora usa `FEATURED_HOME_SLUGS` fijo: A Gran Escala, Penguin Endless Love, Caracas Love Art. Portada de Caracas Love Art = imagen de "Obra 57". Nueva Server Action `setCollectionCover` (ver sección 3) + UI en `work-form.tsx`: desde la ficha de una obra ya guardada, elegís una colección en un `<select>` y un botón usa la imagen principal de esa obra como portada de la colección elegida. `display_order` de Bóveda corregido a 4 (el usuario lo había puesto a mano vía admin; mi script de reordenamiento anterior lo había pisado sin querer a 0) — orden final: A Gran Escala(1), Penguin(2), Caracas Futura(3), Bóveda(4), Caracas Love Art(5), Skateboard Art(6), Icon Pop(7), Pop & Street(8), Abstracta(9).
- **2026-07-27 · Bóveda pasa a ser colección real + obras sueltas asignadas** — El usuario creó "Bóveda" como colección de verdad desde `/admin/collections` (antes solo existía como tarjeta hardcodeada en `/colecciones` apuntando a `/boveda`, una ruta que nunca se construyó → 404). Se movieron las 36 obras sin `collection_id` a esa colección (junto con 3 que el usuario ya había asignado a mano, total 39). `display_order` reordenado: Bóveda(0), A Gran Escala(1), Penguin(2), Caracas Futura(3), Caracas Love Art(4), Skateboard Art(5), Icon Pop(6), Pop & Street(7), Abstracta(8). Se quitó el bloque hardcodeado de Bóveda en `colecciones/page.tsx` — ahora fluye como una colección normal de la grilla (con su link genérico `/colecciones/boveda`, ya no `/boveda`), evitando la tarjeta duplicada que había quedado mientras coexistían la versión vieja hardcodeada y la fila real nueva.
- **2026-07-22 · Nav: círculo turquesa alternado** — `components/public/artist-nav.tsx` (desktop): el borde tipo "pill" que antes solo tenía Penguin (blanco/hueso) ahora alterna en toda la barra por índice (`idx % 2 === 1`: Penguin, Trabajos, Tienda, Contacto quedan marcados; Inicio, Colecciones, Eventos, Historia no) y cambia de blanco a turquesa (`border-teal/50`, hover `bg-teal`). No se tocó el menú mobile (no tenía este estilo antes tampoco).
- **2026-07-22 · Lote de pedidos de Ova/Gerardo (código + datos)** — Nav "Historia" → "Biografía del Artista" (`messages/{es,en}.json`); headline de esa página → "HISTORIA DEL ESTUDIO / ARTISTA"; firma centrada (antes a la derecha); "CARACAS · MIAMI" → "+ ARGENTINA" ahí, en el footer del home y en el subline de `/contacto` (sin tarjeta de contacto propia — no hay teléfono real de Argentina todavía). Mosaico "04 · DIARIO" del home (`page.tsx`) y campo `artists.instagram` pasan de `@gerardocamposestudio` a `@gerardoecampos` (cuenta personal, a pedido explícito — afecta también el footer dinámico que lee ese campo). `/colecciones`: se eliminó el bloque fijo "Penguin + Bóveda"; ahora es una sola grilla ordenada por `display_order` con Bóveda inyectada primera (no es fila de `collections`, siempre fija en esa posición) y "A Gran Escala" con tratamiento visual destacado (card más grande, badge "Destacada") — Penguin ahora linkea a `/penguin` desde dentro de la grilla en vez de un bloque aparte. Orden final: Bóveda, A Gran Escala, Penguin, Caracas Futura, Caracas Love Art, Skateboard Art, Icon Pop, Pop & Street, Abstracta. Portada de "A Gran Escala" = `gioconda-gc.jpg` (la Gioconda, una de las 11 obras reales de esa expo). 2 exhibitions nuevas tipo `collaboration`: Todo Miami (2019), Vitrinarte (2017) — alimentan `/trabajos`. (Se insertó también "TE Artista Connection" 2023 pero resultó duplicado de "The Artistic Connection" 2023 ya existente — se borró tras confirmar con el usuario.) **Pendiente:** foto de Gerardo/estudio en hero del home e historia (bloqueado, falta la foto); punto de "tienda con bocetos" pospuesto a pedido del usuario.
- **2026-07-14 · Publicación masiva + 3 colecciones nuevas** — Las 59 obras con foto real pasaron a `is_published=true` (55 estaban en Borrador) vía update directo en prod, a pedido de Gerardo para mostrar el catálogo ya, sin esperar fichas técnicas/precios. Colecciones nuevas creadas desde `/admin/collections` (vacías, sin obras asignadas todavía, `is_published=true` por default): **A Gran Escala** (`a-gran-escala`, en `Large Scale`), **Skateboard Art / Patinetas Personalizadas** (`skateboard-art-patinetas-personalizadas`, en `Skateboard Art / Custom Skateboards`), **Caracas Futura** (`caracas-futura`, en `Future Caracas`). Total 8 colecciones. Nota: la colección "A Gran Escala" es una entidad DB nueva, distinta de la ruta estática hardcodeada `/a-gran-escala-2022` (sección 1.1) — no están vinculadas entre sí.
- **2026-07-14 · Fix RLS: co-admin no podía crear/editar colecciones ni exhibiciones** — el fix de auth de hoy (co-admin vía `ADMIN_TEAM`) solo se había aplicado a `works`. `collections/actions.ts`, `exhibitions/actions.ts`, `collections/page.tsx` + `[id]/page.tsx`, `exhibitions/page.tsx` + `[id]/page.tsx` seguían usando el cliente `supabase` normal (RLS exige `owner_user_id`, no alcanza a co-admins) — se migraron a `db` (cliente admin de `requireArtist()`), igual que works. En `settings/actions.ts:updateProfile`, el upload de la firma a Storage pasó de `supabase.storage` a `admin.storage` (mismo motivo). `owners`, `transfers`, `events`, `works/import` ya usaban `createAdminClient()` directo — no les afectaba.
- **2026-09-30 · Círculo de Aliados Comerciales (página privada por invitación)** — Pedido de Prato/Gerardo: una página de acceso solo por link para aliados comerciales que confirma su pertenencia oficial y explica comisión (15% estándar), protocolo de reserva/cobro/entrega y recursos (catálogo, paquete gráfico). Reutiliza: `requireArtist` + cliente admin, patrón de acción pública + email de `checkout/actions.ts`, estilo GCE del certificado, PDF de catálogo ya existente. Piezas nuevas: migración `20260930120000_allies.sql` (tablas `allies` y `ally_requests`, RLS solo owner, sin policies públicas; **aplicada el 2026-09-30** al proyecto `hyodqtztuieflzgkcfky` con el MCP de proyecto de `.mcp.json`, confirmando el `project_ref` antes de ejecutar — el MCP conectado en la sesión de origen apuntaba al proyecto Viaje, no al de Gerardo), `lib/allies/{config,token}.ts`, ruta `/aliados/[token]`, `/admin/allies` (+ entrada "Aliados" en el sidebar) y tipos en `database.types.ts` (a mano, sin regeneración automática disponible). Decisiones: (1) **un link personal por aliado** (no un link compartido) — permite revocar/regenerar uno sin afectar a los demás, saber quién entró y pactar una comisión distinta por aliado; (2) el token nunca se distingue en el error (404 idéntico para inválido/inexistente/desactivado); (3) infraestructura de privacidad: `proxy.ts` pasa `/aliados/*` sin locale, `robots.ts` lo excluye, `sw.ts` lo sirve `NetworkOnly` (un link revocado no debe abrirse desde el caché del navegador), `next.config.ts` agrega `X-Robots-Tag: noindex, nofollow, noarchive` + `Cache-Control: private, no-store` y la página usa `referrer: no-referrer` para no filtrar el token por Referer hacia wa.me/Instagram. **Fuera de alcance a propósito:** perfil del aliado con datos bancarios pre-guardados (sugerencia de Prato) — son datos sensibles (PII financiera) y merecen decisión aparte (cifrado at-rest como las claves Ed25519, o seguir coordinándolo por WhatsApp). **Verificado en producción (2026-09-30):** token válido 200 con `X-Robots-Tag: noindex` y `Cache-Control: private, no-store`; token inexistente o con forma basura 404; desactivar el aliado → 404 inmediato; el formulario de paquete inserta en `ally_requests`; las visitas se cuentan; sin desborde horizontal a 375px; datos de prueba borrados. **Pendientes:** (a) `RESEND_API_KEY` no está configurada en producción, así que el email de aviso al artista (`requestAllyPackage`) es no-op — las solicitudes se ven solo en `/admin/allies`; (b) ~~teléfonos~~ — resuelto el 2026-09-30: `lib/allies/config.ts` ya tiene los de Gerardo (+58 424-1377776) y Rafael Prato (+58 412-6357367); las obras y el paso 1 del protocolo abren WhatsApp con mensaje prellenado (las obras reservan con el primer contacto, Gerardo).
- **2026-09-29 (2) · Auditoría sitewide: imágenes estiradas por width/height declarados mal (16 archivos)** — A partir de un reporte puntual ("el sticker de Gerardo Campos se ve estirado, aunque el archivo no lo esté"), se armó un script (Python + Pillow) que recorre todo `app/` y `components/` buscando cada `<Image>` sin `fill` y compara su `width`/`height` declarado contra las dimensiones reales del archivo en `public/`. Hallazgo: 61 usos auditados, la mayoría con el mismo bug — alguien declaró `width`/`height` "a ojo" (a veces literalmente cuadrados) sin mirar el archivo real, y Next/Image usa esos props para computar el aspect-ratio con el que estira el canvas al recuadro CSS. Los más graves:
  - **Los 4 stickers** (`STICKER-00/01/02/05.png`) son todos 1773×888 (ratio ~2:1) pero estaban declarados como **cuadrados** en casi todos lados (ej. 520×520, 420×420, 220×220) — se estiraban ~50% de alto de más. El peor caso, `/trabajos`, los declaraba 420×560 (¡más alto que ancho!, 62% de desviación).
  - **`logo-horizontal-white.png`** (nav + footer del sitio — visible en TODAS las páginas) es en realidad un lienzo cuadrado 4500×4500 con el logo horizontal dibujado adentro con relleno arriba/abajo (mismo lienzo/plantilla que comparten `logo-isotype-*`, `logo-badge-color`, `logo-wordmark-badge-color` — bug (1) de esta misma fecha ya había tropezado con esto en `logo-wordmark-badge-color.png`). Estaba declarado 200×80 / 160×64 (ratio 2.5) en vez de 1:1 — el logo del nav/footer se veía sutilmente más ancho de lo real en cada página del sitio.
  - **`signature-white.png`** (firma decorativa) tiene 8 usos con 6 proporciones declaradas distintas entre sí (120×40, 180×60, 200×70, 220×80, 260×120...), ninguna exacta — real es 1715×651.
  - **La sub-marca Penguin** (`/penguin`) tenía 3 archivos con desviaciones de 18-25% (`lockup-coal-on-ivory.png`, `wordmark-coal.png` en un uso).
  Fix: se corrigieron los 16 archivos, `width`/`height` ahora igual a las dimensiones reales del archivo en los 61 usos (re-auditado tras el fix: 0 desviaciones >1%). Donde el recuadro CSS fijaba ancho Y alto en píxeles (sin `w-auto`/`h-auto`) se agregó `object-contain` para que el contenido no se recorte ni se estire dentro de esa caja (`passport/[work]/page.tsx` ×2, `eventos/page.tsx`). Donde no había ninguna clase de tamaño (el `<Image>` renderizaba literal al tamaño de los props, ahora mucho más grandes al ser las dimensiones reales) se agregó una clase `w-[Npx] h-auto` o `h-[Npx] w-auto` preservando el tamaño visual que ya tenía antes del fix. Archivos tocados: `components/public/artist-nav.tsx`, `artist-footer.tsx`, y en `app/`: home, `obra/[slug]`, `colecciones` (+ `[slug]`), `contacto`, `eventos` (+ `[slug]`), `tienda` (+ `checkout`, `gracias`), `trabajos`, `a-gran-escala-2022`, `penguin`, `passport/[artist]/[work]`.
- **2026-09-29 · Fix obra-14 (slug roto tras venta) + política de slug automático hasta certificar** — El equipo de Gerardo editó la obra `obra-14` (La Gioconda / "Dolce & Gabbana") tras venderla y escribió `"Gioconda Art/GC"` directo en el campo **slug** (pensado como identificador de URL, no como título) — la barra `/` partía la URL en dos segmentos y el link público (`/passport/gerardo-campos/obra-14`) empezó a dar 404. Se corrigió esa obra puntual (slug de vuelta a `obra-14`, foto de portada nueva subida a `gerardo-campos/obra-14/`, recertificada — mismo `registry_seq`/GCE-2026-009, pero el payload firmado ahora sí trae las dimensiones reales 88×109×1.5cm, que se habían corregido en la ficha *después* de la certificación original y por eso no aparecían: el certificado es una foto firmada de los datos al momento de certificar, no un reflejo en vivo). Para que no se repita, `app/admin/(protected)/works/actions.ts` cambia la política de slug:
  - `createWork`/`updateWork`: cualquier slug manual pasa SIEMPRE por `slugify()` (antes solo se aplicaba si el campo venía vacío — un slug tipeado a mano se guardaba tal cual, sin sanear).
  - `updateWork` además consulta `is_certified` antes de decidir: **mientras la obra no esté certificada, el slug se recalcula del título en cada guardado** (a pedido explícito del usuario — el nombre real de la pieza se termina de definir al cargarla). **Una vez certificada, el slug se congela** — solo cambia si se edita a mano (siempre saneado) — porque a partir de ahí el link puede estar ya impreso en el certificado o grabado en un chip NFC.
  - `work-form.tsx`: el campo de slug ahora es condicional (`isCertified` prop, viene de `work.is_certified` en `[id]/page.tsx`) — deshabilitado con vista previa en vivo (`slugify(título)`, título ahora controlado con `useState`) mientras no esté certificada; editable con aviso (⚠️ rompe QR/NFC ya distribuidos) una vez certificada.
- **2026-09-24 (7) · Certificado PDF: fuentes estáticas (fix real de "sin letras") + botón "Copiar link del certificado" para NFC** — Tras el fix (6), el PDF seguía viéndose sin texto en algunos visores (Adobe/nativos), aunque el texto sí existía (se podía seleccionar/resaltar) — confirmado con capturas del usuario. Causa real: `Satoshi-Variable.woff2` es una fuente VARIABLE (eje `wght`), y las fuentes variables embebidas via pdfkit/fontkit son inconsistentes entre visores de PDF — Chrome/PDF.js las tolera, otros visores no logran resolver los glifos de la instancia. Fix: se generan 3 instancias **estáticas** reales (sin tabla `fvar`) con `fonttools varLib.instancer` desde el mismo `.woff2` de la web — `public/brand/gerardo-campos/fonts/Satoshi-{Regular,Medium,Bold}.ttf` (400/500/700) — y `lib/pdf/certificate-document.tsx` las registra en vez de la variable (la web sigue usando la variable original, sin tocar). Verificado cruzado con `pdftoppm` (poppler, motor independiente de Chrome) + 4 descargas seguidas sin intermitencia. De paso: fuentes/imágenes del PDF (Anton, Satoshi, cinta, firma, logo) pasan de `fetch()` por HTTP a la propia URL de producción (una condición de carrera real — a veces el propio dominio no respondía a tiempo desde dentro de su misma función serverless, y el texto/cinta desaparecían sin error) a lectura directa del filesystem (`path.join(process.cwd(), "public/...")`), incluidas en el bundle vía `outputFileTracingIncludes`. También se corrigió un bug de ligaduras "fi"/"fl"/"ff" que PDFKit comía por completo ("certifica" → "certifca") insertando un ZWNJ invisible entre esas letras (`breakLigatures()`). Tamaño del disclaimer subido 5.5pt → 7.5pt a pedido del usuario (se veía muy chico).
  - **`app/admin/(protected)/works/[id]/copy-link-button.tsx`** (nuevo, client) — botón "Copiar link del certificado" en la sección de certificación de `/admin/works/[id]`, visible solo si la obra está certificada. Copia al portapapeles la URL exacta del passport (`{NEXT_PUBLIC_APP_URL}/passport/{artist.slug}/{work.slug}`) — pensado para el flujo de programar chips NFC (Gerardo ya compró chips NTAG213/215 simples): antes había que armar esa URL a mano con el slug cada vez.
- **2026-09-24 (6) · Fix: el endpoint de PDF crasheaba en producción (`MODULE_NOT_FOUND`)** — Tras el deploy de (5), el usuario probó "Descargar PDF" y seguía cayendo al diálogo de impresión del navegador (no descargaba nada). Diagnosticado con `vercel logs` en vivo mientras se disparaba la request: la función serverless de `/api/certificate/[artist]/[work]/pdf` crasheaba con `Error: Cannot find module '.../pdfkit/js/standard-fonts/Helvetica.cjs'` (exit 500, `Content-Length: 0`) — `pdfkit` (dependencia interna de `@react-pdf/renderer`) carga sus fuentes estándar (`.afm` + `standard-fonts/*.cjs`) con `require()` dinámico en runtime, y el file-tracing automático de Next.js/Vercel para funciones serverless no detecta esos requires dinámicos, así que no empaqueta esos archivos en `/var/task`. Fix: `next.config.ts` agrega `outputFileTracingIncludes: { "/api/certificate/**/*": ["./node_modules/pdfkit/js/**/*"] }` — fuerza a incluir todo el directorio de pdfkit en el bundle de esa función. Verificado localmente: el `.nft.json` de la ruta pasó de no listar `pdfkit/js/standard-fonts` a incluir el directorio completo de `pdfkit` (8 entradas de trace, antes solo `data/`+`.mjs`+`package.json` sueltos).
- **2026-09-24 (5) · Certificado: descarga de PDF real (un clic, sin diálogo de impresión)** — A pedido explícito del usuario (confirmado antes de tocar código): el botón "Descargar PDF" deja de usar `window.print()` y pasa a descargar un PDF generado server-side. Nuevas piezas:
  - **`lib/public/certificate-fields.ts`** (nuevo) — extrae el cálculo de campos del certificado (ID de registro, colección, dimensiones, edición, fecha, texto legal/disclaimer) que antes vivía inline en `passport/[artist]/[work]/page.tsx`, para que la pantalla y el PDF usen exactamente la misma lógica y no se desincronicen.
  - **`lib/pdf/certificate-document.tsx`** (nuevo) — el mismo diseño del certificado pero en componentes de `@react-pdf/renderer` (`Document`/`Page`/`View`/`Text`/`Image`, no HTML/CSS — es un motor de layout aparte, tipo React Native). Usa las fuentes base del PDF (Helvetica/Helvetica-Bold) en vez de Anton/Satoshi — Anton se carga vía `next/font/google` (sin archivo estático exportable) y Satoshi es variable-woff2 (poco compatible con el motor de fuentes de react-pdf) — se le avisó al usuario que la tipografía del PDF queda parecida pero no idéntica a la de pantalla.
  - **`GET /api/certificate/[artist]/[work]/pdf`** (nuevo Route Handler, público) — repite la misma verificación que `/passport` (`is_certified` + `verifyPayload()` de la firma Ed25519 — 404 si no certifica o la firma no verifica), arma el mismo QR, y devuelve el PDF con `renderToBuffer()` + `Content-Disposition: attachment`. Los assets estáticos (cinta, firma, logo) se pasan como URL absoluta (`NEXT_PUBLIC_APP_URL` + path) porque `Image` de react-pdf corre server-side y no resuelve rutas relativas.
  - El botón en `/passport/[artist]/[work]` pasa de `<CertificateDownloadButton>` (client component con `onClick={() => window.print()}`, **borrado**, ya no lo usa nadie) a un `<a href=".../pdf" download>` plano.
  - El CSS de impresión (`@media print` en `globals.css`, fix (4)) se deja intacto como fallback manual (Ctrl+P sigue funcionando bien, una sola hoja) — ya no es lo que dispara el botón, pero no molesta que siga ahí.
- **2026-09-24 (4) · Certificado: fix real de las 3 hojas + limpieza visual** — El fix (3) (`position:fixed`→`absolute`) no alcanzó — el usuario confirmó que seguía saliendo en 3 hojas. Causa real: `visibility: hidden` en `body *` (para esconder el resto de la página al imprimir) **no saca los elementos del flujo del documento** — banda de verificación, payload firmado, historial de propietarios, footer, etc. seguían ocupando su alto real (invisible pero presente), así que el documento entero seguía siendo varias páginas de alto. Se cambió a `display: none` vía selector `.passport-root > *:not(:has(#certificate-print-card))` (nueva clase `passport-root` en el div raíz de la página) — esto sí saca del flujo todo lo que no sea la sección del certificado. También: el padding vertical de la sección (`py-12 sm:py-20`) se pone en `0` durante impresión (`print:!p-0`, sumaba ~160px de alto de más), y `@page` pasa de `letter landscape` a `a4 landscape` — el canvas del certificado (1123×794px) mide exacto A4 horizontal a 96dpi (297×210mm), no Letter (11in=1056px ≠ 1123px) — otra inconsistencia del spec original del cliente (texto decía "Letter" pero las medidas de diseño eran A4). Además, a pedido del usuario: se sacó la cinta que había quedado duplicada "afuera" de la tarjeta (cambio (2), ya redundante con la de adentro del cambio (3)) y el fondo de la columna de la foto pasa de `bg-gce-canvas` (crema) a `bg-[#CCF0EE]` (mismo verde-menta que el panel de datos, a pedido explícito). **Pendiente de decisión con el usuario:** pidió que el botón simplemente descargue el PDF sin pasar por el diálogo de impresión del navegador — eso requiere generar el PDF server-side (ej. `@react-pdf/renderer`, sin dependencias de navegador headless) en vez de `window.print()`, cambio de arquitectura que se le consultó antes de implementar.
- **2026-09-24 (3) · Certificado: cinta dentro de la tarjeta (no al lado) + fix impresión a 3 hojas** — El usuario aclaró con el mockup real: la cinta atraviesa TODA la tarjeta (foto y panel de datos), recortada exacto al borde del certificado, por detrás del contenido pero por encima de los fondos planos — no es un elemento suelto al costado como quedó en el cambio (2). `certificate-card.tsx` se reestructuró en 3 capas apiladas: fondos planos (`z-0`, canvas para la columna de foto + `#CCF0EE` para la de datos) → cinta (`z-[1]`, `object-cover` de `inset-0`, recortada por el `overflow-hidden` de la tarjeta) → contenido real (`z-[2]`, imagen/título/ficha técnica/legal/QR/firma; los bloques de texto llevan `bg-[#CCF0EE]/90 backdrop-blur-sm` propio para no quedar ilegibles sobre la cinta). Además, al probar "Descargar PDF" (`window.print()`) aparecían dos bugs reales: (1) la cinta tenía `print:hidden` puesto a propósito por error — si el mockup la muestra como parte del certificado impreso, tiene que salir en el PDF también, se sacó esa clase; (2) el certificado se exportaba en **3 hojas duplicadas** — causa: `#certificate-print-card { position: fixed; ... }` en `globals.css`, y `position:fixed` se re-dibuja en CADA página al imprimir (bug clásico de CSS print). Cambiado a `position: absolute` + tamaño fijo `11in x 8.5in` (en vez de `100vw/100vh`) + `overflow: hidden` para garantizar una sola hoja Letter horizontal sin recortar contenido de forma impredecible.
- **2026-09-24 (2) · Certificado: cinta teal decorativa de fondo** — Verificación en vivo (`obra-75` certificada de prueba, ver entrada anterior) mostró la tarjeta con mucho espacio negro vacío alrededor en pantallas anchas — medido con `getBoundingClientRect()`: la tarjeta SÍ mide el ancho correcto (1091px dentro del contenedor de 1123px, no es un bug de layout), lo que faltaba era el gráfico de cinta teal que el mockup del cliente muestra cruzando detrás de la tarjeta, llenando ese espacio. Nuevo asset `public/brand/gerardo-campos/certificado-cinta-teal.png` (el mismo PNG con transparencia real que mandó el cliente, confirmado con Pillow: fondo alpha=0, cinta en `#00B2A9` opaco) posicionado absoluto detrás de la tarjeta (`z-0`, `print:hidden` — no debe salir en el PDF exportado).
- **2026-09-24 · Certificado rediseñado + ID de registro + PDF export (según "Ficha Técnica y Diseño UI")** — El cliente mandó un spec de diseño detallado (handoff pixel-perfect) para el certificado de autenticidad. Se implementó:
  - **Migración:** `supabase/migrations/20260924100639_works_registry_seq.sql` agrega `works.registry_seq bigserial` (secuencia global, NO reinicia por año — se muestra formateado como `GCE-<año de certified_at>-<seq con padding a 3>`, ej. `GCE-2026-047`). Solo se muestra/genera para obras con `is_certified=true`. Aplicada a prod vía el MCP de Supabase (ver nota de infraestructura abajo) — `database.types.ts` actualizado a mano con la columna nueva (no hay forma automática de regenerar tipos desde este entorno todavía).
  - **`components/public/certificate-card.tsx`** (nuevo) — la tarjeta visual del certificado: imagen a la izquierda (`object-fit: contain`, NUNCA recorta ni deforma, como pide el spec) + panel de datos a la derecha sobre fondo `#CCF0EE` (color nuevo, específico de este componente, no es de BRAND.md) con: ID de registro, Colección/Clasificación (`{nombre de la colección o "Universo Contemporáneo"} / {"Pieza Única" o "Edición Seriada"}`), año, técnica, dimensiones, tipo de edición, fecha y lugar de emisión, texto legal, QR (100×100) + firma oficial (192×85, `public/brand/gerardo-campos/certificado-firma-oficial.png`, asset que mandó el cliente) uno al lado del otro, disclaimer al pie. Responsive: una sola columna apilada en mobile.
  - **`components/public/certificate-download-button.tsx`** (nuevo, client) — botón "Descargar PDF" que dispara `window.print()`.
  - **Reglas `@media print` en `globals.css`** — `@page { size: letter landscape; margin: 0 }`, oculta todo excepto `#certificate-print-card`, fuerza `print-color-adjust: exact` para que el fondo oscuro y el panel `#CCF0EE` no salgan en blanco al imprimir.
  - **`app/passport/[artist]/[work]/page.tsx`** — el query de `works` suma `registry_seq` y el join `collections(name_es, name_en)`. La vieja sección "HERO OBRA" ahora es condicional: si `is_certified && payload` → nueva `<CertificateCard>` + botón de descarga; si no → hero simple de antes (sin datos de certificado que no existen). QR generado server-side con la librería `qrcode` (nueva dependencia, `qrcode.toDataURL()`), apuntando a la URL pública del passport. Se sacó el botón viejo "Descargar PDF" del footer que apuntaba a `/api/certificate/pdf` — esa ruta **nunca existió** (era un link muerto desde que se armó esta página).
  - **Pendiente de verificación visual:** no hay ninguna obra certificada en producción todavía (`is_certified=true` da 0 resultados), así que el diseño nuevo no se pudo confirmar en vivo — falta certificar una obra real desde `/admin/works/[id]` para verlo funcionando.
  - **Nota de infraestructura (importante para el futuro):** esta red no puede conectarse directo a Postgres por los puertos 5432/6543 (TLS se corta a mitad de handshake — confirmado con .NET y Node, mismo servidor por 443 conecta perfecto, así que es bloqueo de puertos de DB en el camino de red, no del equipo). Para cualquier DDL futuro, usar el MCP de Supabase agregado hoy: `claude mcp add --scope project --transport http supabase "https://mcp.supabase.com/mcp?project_ref=hyodqtztuieflzgkcfky&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching"` (queda en `.mcp.json` del repo) + `claude /mcp` para autenticar con la cuenta `ovavision.ve@gmail.com`. Ese MCP corre por HTTPS (API de administración de Supabase), no por conexión directa a Postgres, así que esquiva el bloqueo de red. Sigue sin estar disponible dentro de esta sesión de conversación específica (es un servidor de proyecto, se detecta solo al arrancar una sesión nueva) — para usarlo hace falta una sesión de Claude Code nueva en esta carpeta.
- **2026-09-02 (5) · Fix "NO FAKE ART" que quedó en `artists.tagline_es/en`** — El barrido del cambio (13) del 2026-08-14 fue solo por código (`grep` en `app/`/`components/`/`messages/`) — no cubría contenido en DB. `artists.tagline_es` ("Creando para el futuro — NO FAKE ART") y `tagline_en` alimentan `generateMetadata()` (meta description, og:description, twitter:description) — no se veían en pantalla pero sí en el `<head>`/SEO. Corregido con mutación directa en prod (sin el sufijo). Se verificó con un barrido por `fetch` + `.toLowerCase().includes('fake art')` sobre `artists`, `collections`, `works`, `exhibitions`, `experiences` (todas las columnas de texto bilingües) — 0 resultados restantes. No hizo falta redeploy, el fetch de metadata no tiene cache propio.
- **2026-09-02 (4) · Catálogo PDF en el nav** — Nuevo archivo estático `public/brand/gerardo-campos/catalogo-gerardo-campos-estudio.pdf` (el que mandó el usuario, `GCE_compressed.pdf`, 20 páginas). Link nuevo en `ArtistNav` (desktop + mobile), solo para `isGerardo`, como `<a target="_blank" rel="noreferrer">` (no usa el `Link` de next-intl porque es un asset estático fuera del prefijo de locale, no una ruta) con un ícono de descarga inline (`DownloadIcon`, SVG propio) y label `t("catalog")` — clave nueva `nav.catalog` agregada a `messages/es.json` ("Catálogo") y `messages/en.json` ("Catalog").
- **2026-09-02 (3) · Fix links rotos "Obra Reciente" (2 spots, 404 los dos)** — `colecciones/page.tsx` apuntaba a `/${slug}/obra-reciente` (esa ruta nunca existió) y `historia/page.tsx` apuntaba a `/${slug}/obra` (existe `/obra/[slug]` pero no `/obra` a secas — 404 sin un slug). Ambos CTA "VER OBRA RECIENTE →" ahora apuntan a `/${slug}/colecciones/boveda` (la colección Bóveda real, con obras cargadas) en vez de inventar una ruta/feed nueva.
- **2026-09-02 (2) · Limpieza de datos: obra demo publicada + colección Skateboard vacía** — Investigando "imágenes que no cargan" en `/colecciones` (brief de correcciones) se encontró que la colección "Skateboard Art / Patinetas Personalizadas" tenía `cover_image_url: null` (cae al placeholder del isotipo — lo que se reportó como "imagen rota") y su única obra era **"Obra de muestra (demo tienda)" publicada y a la venta por USD 800** en producción — dato de prueba que nunca debió quedar público. Se despublicó esa obra (`is_published=false, is_for_sale=false`) y la colección (`is_published=false`, igual que `caracas-futura` que ya estaba así) hasta que haya fotos reales de skateboard. Con esto los 7 items restantes del grid de colecciones tienen portada real (verificado con `curl` uno por uno, todos 200).
- **2026-09-02 · Brief de correcciones (Ova) — precios, Tour del atelier, crop Penguin, footer, alt** — Lote grande a pedido del usuario:
  - **Precios ocultos en experiencias/servicios** (no en obras/tienda, eso no se tocó): tarjetas del home ("03 · Experiencias"), grilla `/eventos`, detalle `/eventos/[slug]` (celda "PRECIO" del `<dl>`, sidebar "TOTAL", barra sticky mobile) y el aviso de `booking-calendar.tsx` (mantiene el aviso "esta experiencia tiene costo", pero sin el monto). El campo `price_usd` en DB no se tocó — solo se dejó de mostrar; sigue disponible para cuando se decida re-mostrarlo o para coordinarlo por fuera.
  - **"Tour del atelier" oculto**: `is_published=false` en la tabla `experiences` (antes `true`) — a pedido, porque no hay visitas públicas al estudio por ahora. Reversible desde Supabase (no hay UI de admin para experiencias todavía).
  - **Crop de "Penguin Endless Love" en las tarjetas de `/colecciones`**: la portada (`/brand/penguin/sculpture.webp`) es una foto vertical con la cabeza casi pegada al borde superior; el `object-cover` centrado de la tarjeta le cortaba la cabeza. Se agregó `object-top` (recorta siempre desde abajo) en el único spot que usa `object-cover` para portadas de colección.
  - **Email del footer**: `artists.email` en prod pasa de `gerardo@innova.local` (placeholder de dev) a `Gerardocampos.estudio@gmail.com` — mutación directa en prod, el footer lo lee de ahí (no estaba hardcodeado en código).
  - **Nav sin 404**: se verificaron los 8 links del nav principal contra producción (`curl`, todos 200) — no había ningún roto ahí (los rotos eran los 2 CTA "Obra Reciente", ver entrada aparte).
  - **Alt del hero del home**: pasa de `alt=""` a una descripción real ("Gerardo Campos pintando en su estudio" / EN). El resto de las imágenes con `alt=""` (stickers, patrones de fondo) se dejaron así a propósito — es la práctica correcta de accesibilidad para contenido puramente decorativo, no un pendiente.
- **2026-08-14 (13) · Eliminar todo rastro de "NO FAKE ART" (texto y gráfico)** — Pedido del brief de correcciones. Texto visible quitado/reescrito en 14 archivos: `layout.tsx`/`manifest.ts` (meta description), `artist-footer.tsx` (tagline), `passport/[artist]/[work]/page.tsx` (título de obra, watermark, CTA — 3 spots), `certificados/page.tsx` (eyebrow "07 · NO FAKE ART" → "07 · CERTIFICADOS"), `contacto/page.tsx` (footer firma → "CREANDO PARA EL FUTURO"), home `page.tsx` (badge esquina del hero eliminado por completo — no tenía otro contenido; marquee del manifiesto ya no repite "NO FAKE ART ✦"; copy de "Certificá tu obra" sin "sin fake art"), `eventos/[slug]/page.tsx`, `obra/[slug]/page.tsx`, `historia/page.tsx` (quote EN pasa de "NO FAKE ART" a "CREATING FOR THE FUTURE", ES ya decía "Creando para el futuro"), `tienda/page.tsx` (badge eliminado, igual que home), `tienda/gracias/page.tsx` (caption + paso 03 del checklist), `tienda/checkout/page.tsx`. Además, **STICKER-03.png y STICKER-06.png son literalmente el gráfico "NO FAKE ART"** (magenta y teal respectivamente, confirmado visualmente) — se reemplazaron por STICKER-02.png/STICKER-05.png (mismo isotipo wordmark "GERARDO CAMPOS ESTUDIO", sin el texto NO FAKE ART, mismo color) en las 11 ocurrencias donde aparecían: home, `/trabajos`, `/contacto`, `/certificados`, `/passport/[artist]/[work]`, `/obra/[slug]`, `/tienda/gracias`, `/tienda/checkout` — mismo tamaño/rotación/posición en cada spot, solo cambia el `src`. Los dos PNG originales no se borraron de `public/` (podrían reusarse si el cliente pide volver atrás).
- **2026-08-14 (12) · Dominio de producción único: `gerardo-campos-estudio.vercel.app`** — El proyecto tenía `innova-art-passport.vercel.app` configurado como Domain en Project Settings de Vercel (no solo un alias suelto) — por eso `vercel alias rm` lo borraba pero un `vercel deploy --prod` posterior lo recreaba solo. Se entró al dashboard (vercel.com → proyecto `gerardo-campos-estudio` → Settings → Domains) y se removió ahí, de forma permanente, a pedido explícito del usuario. Se agregó `gerardo-campos-estudio.vercel.app` (dominio limpio, sin sufijo de team) como el único Domain del proyecto, conectado a Production — este sí persiste y se re-alía solo en cada deploy futuro. **`innova-art-passport.vercel.app` ya no existe — cualquier link viejo con ese dominio da 404 para siempre.** URL correcta a partir de ahora: `https://gerardo-campos-estudio.vercel.app`.
- **2026-08-14 (11) · Hero del home: el párrafo bio ya no invade la foto** — El párrafo bio usaba `max-w-prose` (65ch ≈ 600-650px), un ancho fijo independiente de cuánto espacio real quedaba antes del borde izquierdo de la foto absoluta — en viewports anchos alcanzaba a meterse debajo/encima de la foto. Pasa a `max-w-md` (28rem/448px), bastante más angosto, para que quede con margen de sobra sin importar el viewport. Contenedor del hero de `max-w-7xl` a `max-w-[96rem]` (más corrimiento a la izquierda, mismo mecanismo del cambio (10): la foto es `absolute` y no le afecta el `max-w` del grid).
- **2026-08-14 (10) · Hero del home: sin borde en la foto + texto más a la izquierda** — Se quita `border-2 border-gce-concrete/15` del contenedor de la foto absoluta (se mantiene `gce-badge-filled`, que solo da el corner-radius superior derecho + fondo, no dibuja línea). El grid del texto pasa de `max-w-6xl` a `max-w-7xl` — como la foto está posicionada `absolute` fuera del grid (no le afecta el `max-w`), ensanchar el contenedor centrado corre el punto de inicio del texto hacia la izquierda sin mover ni redimensionar la foto.
- **2026-08-14 (9) · Hero del home: vuelta al layout absoluto original, a pedido explícito** — Después de 3 rondas de ajuste (cambios (3), (7), (8) de hoy) buscando que la foto respete el margen de la página, el usuario pidió explícitamente volver a como estaba en el primer deploy de hoy: foto `absolute right-0 top-1/2 h-[80%] w-[55%]` (pegada al borde del viewport, sin marco dentro del grid, detrás/al lado del texto sin columna propia) — mismo bloque que había antes del cambio (3), solo actualizando el `src` a `artist-home-hero.jpg` (la foto nueva) en vez de `artist-studio.jpg`. El grid vuelve a `max-w-6xl gap-10 lg:grid-cols-[1.1fr_1fr] lg:py-44`. Nota para el futuro: si se vuelve a pedir que la foto respete el margen, los cambios (3)/(7)/(8) de hoy son la referencia de cómo se hizo.
- **2026-08-14 (8) · Hero del home: foto más ancha y más corta** — El usuario marcó con una línea roja sobre un screenshot hasta dónde quería que llegara el borde derecho de la foto (más cerca del borde del navegador que en el cambio (7)) y pidió recortarla abajo porque quedaba "muy larga". Columnas del grid de `lg:grid-cols-[0.8fr_1.2fr]` a `lg:grid-cols-[0.6fr_1.4fr]` (`gap-10`→`gap-6`) — la foto ocupa mucho más ancho relativo al texto. Ratio del contenedor de `aspect-[897/1280]` (0.70, retrato) a `aspect-[4/3]` (1.33, más ancho que alto) + `object-top` — con más ancho asignado, mantener el ratio retrato la hubiese hecho aún más alta; aplanar el ratio y recortar desde abajo (conserva techo/luces/Gerardo/lienzo, corta piso) resuelve ambos pedidos a la vez. `sizes` a 70vw.
- **2026-08-14 (7) · Hero del home: foto más grande, mismo margen** — El usuario mandó una captura de cómo se veía la foto en la versión vieja (a sangre, sin margen) pidiendo ese tamaño — pero aclaró después que quería el tamaño grande CON marco y CON margen, no volver a la versión sin margen. El contenedor del hero pasa de `max-w-6xl` a `max-w-7xl` y el split de columnas de `lg:grid-cols-[1.1fr_1fr]` (texto más ancho) a `lg:grid-cols-[0.8fr_1.2fr]` (foto bastante más ancha que el texto). `lg:py-44` baja a `lg:py-20` porque con la foto más ancha y su ratio 897:1280, una caja más ancha implica bastante más alta — con el padding vertical anterior el hero hubiese quedado excesivo. `sizes` del `Image` ajustado de 45vw a 55vw.
- **2026-08-14 (6) · Hero del home: foto dedicada "Gerardo Home"** — El usuario mandó un encuadre propio de la misma escena (estudio, colgando el lienzo azul), pensado específicamente para el hero del home — más ancho de cuadro que el original (897×1280, ratio ≈0.70 vs 0.80 del `artist-studio.jpg` de `/historia`). Nuevo archivo `public/brand/gerardo-campos/artist-home-hero.jpg` (no reemplaza `artist-studio.jpg`, que sigue siendo la foto de la sección "ESTUDIO" en `/historia`). El contenedor pasa de `aspect-square` (cambio (5) de hoy) a `aspect-[897/1280]` — la proporción exacta del archivo, sin recorte forzado ("como la primera versión", full-bleed dentro de su caja) — y se saca `object-top` (ya no hace falta sesgar el recorte, la imagen entra completa).
- **2026-08-14 (5) · Hero del home: foto menos alta (a pedido, mockup en PowerPoint)** — La foto quedaba con proporción `aspect-[4/5]` (retrato, igual que el original 1080×1350), demasiado alta frente a la columna de texto — se extendía bastante más abajo que el bloque de copy. Pasa a `aspect-square` + `object-top` (recorta desde abajo, conserva la parte de arriba con Gerardo/el lienzo/las luces, corta piso y cables sueltos que no aportaban).
- **2026-08-14 (4) · Fix Service Worker: navegación de páginas públicas pasa de SWR a network-first** — `app/sw.ts`: el hero del home con foto nueva se veía viejo en la primera carga después de cada deploy (confirmado en vivo: `curl` traía el HTML fresco del servidor, pero el navegador con el Service Worker ya instalado mostraba la versión anterior hasta un segundo reload) — causa raíz: la ruta `public-pages` usaba `StaleWhileRevalidate` para las navegaciones (documentos HTML), que por diseño sirve la respuesta cacheada de inmediato y solo actualiza el cache en segundo plano para la *próxima* visita. Se cambió a `NetworkFirst` (mismo patrón que ya usa `/admin`, `networkTimeoutSeconds: 5`) — con conexión, siempre pide la red primero (ve el último deploy sin recargar dos veces); si no hay red, cae al cache (mantiene el soporte offline de la PWA). Se agregó `precacheOptions: { cleanupOutdatedCaches: true }` para que las caches de precache de builds viejos no se acumulen. Riesgo señalado desde la Fase 10 (`09d5162`), confirmado y resuelto hoy.
- **2026-08-14 (3) · Hero del home: la foto pasa a columna propia del grid (no absoluta)** — El bloque de la foto (isGerardo) estaba `absolute right-0 ... w-[55%]`, pegado al borde del viewport sin el padding/margen que sí respeta el resto de la página (`max-w-6xl mx-auto px-4`), y flotando por detrás del texto en vez de al lado. Pasa a ocupar la segunda columna del mismo `grid lg:grid-cols-[1.1fr_1fr]` que ya tenía el texto (reemplaza el `<div aria-hidden>` placeholder vacío que existía ahí) — mismo tratamiento con marco que en `/historia` (`aspect-[4/5]`, `border-2 border-gce-concrete/15`, `gce-badge-filled`). El wash de fondo semitransparente para artistas *sin* foto de estudio (rama `artist.signature_image_url` genérica) se mantiene igual, ahora bajo `!isGerardo`.
- **2026-08-14 (2) · Hero del home: video → foto real del estudio** — `page.tsx` (rama `isGerardo` del hero "00 · ESTUDIO / MANIFIESTO") reemplaza el `<video>` de `animation/logo-animado.mp4` por la misma foto `artist-studio.jpg` (Gerardo de espaldas colgando un lienzo), en un contenedor con marco (`border-2 border-gce-concrete/15 gce-badge-filled`) en vez del video flotante sin borde. El `.mp4` no se borró (sigue referenciado en `/tienda/gracias`).
- **2026-08-14 · Foto real del artista (pendiente desde 2026-07-22)** — Dos fotos de estudio que subió el usuario reemplazan los placeholders genéricos. `artists.signature_image_url` (antes `null`, campo editable desde `/admin/settings`) pasa a apuntar a la foto del mural con pingüinos/columnas — sube al bucket `works` en `gerardo-campos/signature/signature-<ts>.jpg` vía mutación directa en prod (mismo path que usaría el upload del admin). Este campo alimenta el retrato del hero de `/historia` (antes caía al fallback `instagram/profile.webp`). Segunda foto (Gerardo de espaldas colgando un lienzo en el estudio) → nuevo archivo estático `public/brand/gerardo-campos/artist-studio.jpg`, reemplaza la foto de la hoja membretada en la sección "ESTUDIO" de `/historia` (esa imagen de papelería sigue en uso en `/certificados` y `/passport/[artist]/[work]`, no se tocó ahí) y, desde el cambio (2) de hoy, también el hero del home. Ambas optimizadas con Pillow (JPEG calidad 85) antes de subir.
- **2026-07-14 · Fix de peso: sacar `unoptimized` de imágenes remotas** — `/admin/works`, dashboard admin, `/admin/works/[id]` (preview cuando ya es URL guardada), galería de imágenes ya guardadas en `work-form.tsx`, firma en `profile-form.tsx` (idem) y `/passport/[artist]/[work]` dejan de forzar `unoptimized` en `next/image`: ahora pasan por `/_next/image` de Vercel (medido: 1189 KB el original → 84 KB optimizado, -93%). Se mantiene `unoptimized` solo donde el `src` puede ser un `blob:` local recién seleccionado (preview de archivo antes de guardar, condicionado con `.startsWith("blob:")`) — el optimizador server-side no puede resolver blobs del navegador. El loader custom `lib/utils/image-loader.ts` (`supabaseImageLoader`) sigue sin usarse en ningún componente — no hizo falta para este fix, el optimizador default de Next/Vercel ya resuelve remotePatterns de Supabase.

### 2026-11-17 — Agenda con el estudio (correcciones de Gerardo)
- `lib/public/experience-display.ts` (NUEVO): textos de presentación por slug (etiqueta superior, badge, duración y 2.º dato clave como "A convenir" / "Formato: Privado / Corporativo"). Lo usan `app/[locale]/[artist]/eventos/page.tsx` y `eventos/[slug]/page.tsx`. Las columnas numéricas siguen mandando en el calendario.
- Datos en `experiences` (producción): nueva `live-art-show`; `pintar-con-el-artista` renombrada "Pinta con el artista" (120 min); `taller-pop-art-grupal` pasó a `taller-tecnica-contemporanea` (240 min, 6 cupos); `sesion-de-retrato` despublicada.
- Banner inferior de `/eventos`: más padding-bottom en móvil para que no lo tape la barra flotante.

- 2026-11-17: `settings/profile-form.tsx` ahora avisa si la firma pesa > 4 MB y captura errores del guardado (misma causa 413 de Vercel). `works/import` solo sube CSV: sin cambios.

### 2026-11-17 (2) — Lista de cambios de Gerardo
- Menú y página `/trabajos`: "Trabajos" -> "Colaboraciones" (ruta `/trabajos` intacta para no romper links); menú "Eventos" -> "Live Art" (`messages/es.json`, `messages/en.json`).
- Obras sobre fondo blanco (`object-contain` + `bg-white`): `colecciones/[slug]/page.tsx` (portada y grilla) y `objetos-privados/page.tsx`.
- Biografía (`artists.bio_es` / `bio_en`) reemplazada por la nueva versión de Gerardo; el inglés es traducción nuestra. Backup de la anterior: solo en la sesión.
- `/trabajos` (Colaboraciones): ahora muestra `description_es`/`description_en` de cada fila. Cargadas 26 colaboraciones 2020-2025 del documento de Gerardo en `exhibitions` (type=collaboration); "Polar Pilsen" pasó a "Empresas Polar" y "Lits Gelato" se corrigió en su sitio. Quedan sin tocar: Oscar Carvallo, Todo Miami, Vitrinarte (no están en su lista).
- Logos de 10 colaboraciones subidos a Storage `works/gerardo-campos/collaborations/*.webp` y enlazados en `exhibitions.image_url`; `/trabajos` los muestra sobre fondo blanco (`object-contain`). Hard Rock, Renaissance y Empresas Polar se agregaron después (15 logos en total, con Bancamiga y The Private Collections). Faltan las marcas sin logo localizable.
- `lib/public/awards.ts` (NUEVO): premios mostrados al final de `/trabajos` ("Premios y reconocimientos"). En código porque `exhibitions_type_check` solo admite exhibition/collaboration/press. Premios Occamys 2024 cargado.

### 2026-12-02 — Repositorio compartido y publicación automática

- `.github/workflows/publicar.yml` (NUEVO): publica `main` en Vercel si el secreto `VERCEL_TOKEN` existe; frena los cambios de backend respecto de la etiqueta `publicado`.
- `CONTRIBUTING.md` (NUEVO): reparto estética (Prato) / funcionamiento (Luis).
- Este repositorio (GitHub) es la versión oficial; no publicar desde copias locales anteriores.
- El repositorio es **público** desde el 2026-12-02: con repo privado, Vercel Hobby bloqueaba el despliegue por el autor del commit. No agregar claves ni datos privados. La publicación automática usa la CLI 63.1.2 con una llave limitada al proyecto.

### 2026-12-02 — Dominio propio

- Dirección oficial: `https://gerardocamposestudio.com` (DNS en Wix: A `@` → 76.76.21.21, CNAME `www` → cname.vercel-dns.com). `NEXT_PUBLIC_APP_URL` apunta ahí.
- `vercel.json` → `redirects`: `www.gerardocamposestudio.com` lleva a la dirección sin `www`.
- `gerardo-campos-estudio.vercel.app` sigue activa (QR y enlaces anteriores).
- Penguin Endless Love: `gerardocamposestudio.com/pel` (`next.config.ts` → `redirects`). `PENGUIN_SHOP_URL` apunta a la copia del portal (`public/pel`), ya no al sitio externo. Sigue con `noindex`.

### 2026-11-30 — Entrega "PEL y GCE" (respaldo: tag `v1-original`)
- Precios de obra SIEMPRE a consulta: `works/actions.ts` (`deriveSale(status)`; "en venta" se controla con el interruptor, no con el precio); ficha muestra el motivo. Los `price_usd` se conservan en la base.
- Tienda: solo Pop Cube (`is_for_sale`), sin precio. Un objeto privado puesto en la tienda no muestra "Con dueño" ni "ya tiene dueño".
- Experiencias a consulta (`booking-calendar.tsx`); pintar-con-el-artista (antes USD 80) y taller (antes USD 45) sin pago requerido.
- `lib/public/artist-data.ts`: `HIDDEN_COLLABORATIONS` oculta Oscar Carvallo, Todo Miami y Vitrinarte hasta confirmación de Gerardo.
- Penguin: texto de "La promesa" (ES/EN) actualizado en `public/pel/js/i18n.js`.
- Filas "PRUEBA BORRAR" de `briefs` y `pel_requests` archivadas.
- NO publicado: términos y privacidad (texto base con datos entre corchetes, pendiente de abogado).
- Instagram visible corregido a @gerardoecampos en portada, historia y contacto (antes @gerardocamposestudio).

### 2026-11-30 — Correcciones de la lista de Gerardo (publicadas en producción)

- Tienda: `getShopWorks` lista todas las obras publicadas salvo vendidas y privadas (estado `private` o colección de objetos privados). Ya **no depende de `is_for_sale`**.
- Objetos privados: la ficha no ofrece compra ni muestra disponibilidad.
- Experiencias: `booking-calendar.tsx` solo solicita fecha y lleva a `/contacto?experience=&date=`; ya no llama a `/api/bookings` (el endpoint queda sin uso público). Botón "Consultar" en el detalle.
- Contacto acepta `?experience=` y `?date=` y precarga el mensaje.
- Penguin: `lib/public/penguin-links.ts` (NUEVO, `PENGUIN_SHOP_URL`) para "Elige tu Penguin" y "Coleccionar" del pie en esa página. Ese sitio externo envía sus solicitudes por formsubmit.co, no a `/admin/penguin`.
- Diario de portada: sin tarjeta flotante ni etiqueta "IG".
- Voseo reemplazado por tuteo en sitio, correos y admin. Textos de obras y experiencias corregidos en la base de producción.

### 2026-11-30 — Rediseño de portada (publicado en producción)

- Tarjeta de presentación (`tarjeta-01-turquesa.jpg` en `/contacto`, `tarjeta-01.jpg` en el CTA del home) reescrita con `scripts/tarjeta-ciudades.py`: agrega Argentina y deja solo `@gerardoecampos`. Argentina también en el bloque Estudio de `/contacto` y en el pie de `/passport`.
- Menú de 5 entradas (Obra, Penguin, Atelier, Para marcas, Experiencias) + botón "Consultar" (con la pieza cargada en la ficha). Menú secundario en el pie (Coleccionar, Agenda, Contacto, Catálogo).
- Portada: obra primero (`HERO_WORK_SLUG`), "Ver la obra" y cuatro puertas.
- `components/public/line-thread.tsx` (NUEVO): línea animada entre secciones; respeta movimiento reducido.
- Contacto muestra la pieza consultada; tienda sin carrito flotante.
- Fusionado a master y publicado el 2026-11-30 por pedido de Luis. Versión anterior: tag local `v2-antes-rediseno`.

### 2026-12-02 — Idioma y accesibilidad (rama `diseno/capa-narrativa`, publicado el 2026-12-03)

- Respaldo previo: rama `respaldo/original-2026-12-02` (= etiqueta `publicado`, commit `6de6d53`).
- Marquesina de portada, lema de `/contacto`, `/tienda/checkout` y `/tienda/gracias`: ya no salen en español en la versión inglesa.
- `components/public/artist-footer.tsx`: lema, "Contacto", menú secundario y catálogo pasan a `messages/*` (`footer.tagline`, `contact`, `collect`, `agenda`, `catalog`, `label`, `navLabel`); `aria-label` en pie y menú secundario.
- `components/public/artist-nav.tsx`: botón del menú móvil con nombre traducido (`common.menu` / `common.close`) y `aria-expanded`; selector de idioma con `aria-label` y `lang`.
- `app/[locale]/[artist]/layout.tsx`: meta descripción completa para Gerardo (antes solo el lema); los demás artistas siguen con su lema.
- `/contacto`: se quita la cursiva del lema (BRAND.md no admite cursivas).
- Revisado y sin cambios: los `alt=""` del sitio público son stickers, marcas de agua y patrones decorativos; las imágenes de obra y series ya llevan su título.
- Revisado: `tsc --noEmit` y `eslint` sin errores. **No probado:** vista en navegador.

### 2026-12-03 — Portadillas, trayectoria y colaboraciones en línea de tiempo (rama `diseno/capa-narrativa`, publicado el 2026-12-03)

- **Portadillas de series:** `lib/public/series-cover.ts` (NUEVO). En `colecciones/page.tsx` y el bloque "01 · Series" de la portada, la obra más reciente de la serie con foto (desde 2026-12-20 con `object-cover`) reemplaza la portada cuando esta falta o es un patrón de marca (`/brand/gerardo-campos/instagram/HD-0N`, el caso de Icon Pop, Pop & Street y Abstracta en producción). Una portada que sea foto de obra se respeta. Verificado en producción el 03/12: Icon Pop tiene 3 obras (toma Obra 40); **Pop & Street y Abstracta tienen 0 obras**, así que siguen con el patrón hasta asignarles obras en el admin.
- **Trayectoria (`/historia`):** exhibiciones ordenadas del año más antiguo al más reciente (orden hecho en la página; `getArtistExhibitions` no cambia).
- **`components/public/collab-timeline.tsx` (NUEVO, cliente):** colaboraciones de `/trabajos` en orden cronológico sobre un carril lateral con `scroll-snap`. La tarjeta al centro se acerca (escala y opacidad según la distancia al centro, variable CSS `--focus`), regla de años para saltar, línea de avance, flechas y contador, y debajo el detalle completo de la colaboración en foco (todas van en el HTML; se muestra una). Sin logo, la tarjeta muestra el nombre de la marca: al cargar `image_url` en el admin el logo aparece solo. Respeta movimiento reducido.
- `trabajos/page.tsx` (datos de producción al 03/12: 26 colaboraciones 2020–2025, 10 sin logo): el grupo de colaboraciones pasa a `CollabTimeline`; destacadas, prensa y premios siguen con la grilla anterior.
- Se quitan dos cursivas (hero de `/historia` y de `/trabajos`): BRAND.md no las admite.
- Revisado: `tsc --noEmit` y `eslint` sin errores. **No probado:** vista en navegador.

### 2026-12-07 — Penguin dentro del portal: la ventana (rama `diseno/penguin-ventana`)

Pedido de Gerardo: Endless Love y Endless Summer viven dentro de `/penguin` del estudio, con la isla visible y un muestrario de piezas vendidas. Propuesta aprobada por Rafael Prato.

- `app/[locale]/[artist]/penguin/page.tsx` (REESCRITA): entrada del estudio (Anton + ficha), **ventana** con el sitio de Penguin, **"02 · Colección viva"** (muestrario) y cierre "Consultar". Reemplaza la página de manual de marca (logotipo, isotipo, ritual…), que queda en git (tag `v1-original`).
- `components/public/penguin-window.tsx` (NUEVO, cliente): marco del estudio con pestañas Endless Love / Endless Summer / La isla, atajos a las secciones (desplazan solo el interior) y "Pantalla completa". Cargan `/pel/index.html`, `/pel/summer.html` y `/pel/mundo.html` con `?embed=1&lang=…` (copia del portal: las solicitudes siguen llegando a `/admin/penguin`). Escucha `#love`, `#summer`, `#isla` en la dirección y los avisos `postMessage({pel})` del iframe (solo mismo origen).
- `lib/public/pel-live.ts` (NUEVO, servidor): lee `obras/index.json` y `obras/<id>.json` del sitio vivo (Zod, revalida cada 5 min, `[]` si falla). El enlace al certificado (`p.html?o=<id>`) **solo** se muestra cuando la obra ya está bautizada: antes, ese enlace permitiría a cualquiera bautizarla.
- **`public/pel/` puesta al día** con el sitio de Rafael (`RalphaL96/penguin-endless-love`: `main` 94ea7b6 + rama `isla-fase-1` 0840c6b, fusionadas): textos nuevos de Gerardo (17/11), lanzamiento sin colonia de prueba y obras publicadas como archivos (26/11), escenas de tamaños a escala y siluetas reales (28/11), la isla fase 1 y 2 (día de 3 h, mar con nado bajo la superficie, seis clips nuevos; modelos `*-rig.glb` nuevos). Se reaplicaron los parches del portal: importmap a `/pel/vendor/three/`, `FORM_ENDPOINT` a `/api/pel/request`, rutas `css/`, `js/`, `img/`, `models/`. Lo hizo un script que mapea la estructura plana del repo de Rafael a la del portal.
- `public/pel/index.html`, `summer.html`, `mundo.html`: **tercer parche** sobre el código de Rafael — script en el `<head>` que, con `?embed=1` y solo dentro de un iframe, pone la clase `pel-embed`, toma el idioma de `?lang=` y convierte los enlaces a `mundo.html` / `summer.html` / `index.html` en avisos al portal. `public/pel/css/site.css`: reglas `.pel-embed` al final (oculta cabecera, pie, "El artista"; ajusta hero y visor). Reaplicar si se re-copia el sitio de Rafael.
- `next.config.ts`: CSP global gana `frame-src 'self'`; `/pel/*` pasa a `frame-ancestors 'self'` y `X-Frame-Options: SAMEORIGIN` (antes `'none'`/`DENY`). **Reescritura** `/pel/obras/:file([a-z0-9]{1,40}\.json)` → `https://penguin-endless-love.vercel.app/obras/:file` (solo `.json` de nombre simple: la respuesta de un destino externo sale sin nuestros encabezados de seguridad, así que no puede traer HTML; ajuste pedido por Luis en la revisión del PR #1, probado: `.html`, nombres con punto y `..` dan 404): la isla y el certificado del portal leen las obras del sitio de Rafael (destino de los chips) por el mismo origen, sin copia de datos.
- `messages/{es,en}.json`: namespace `penguin`.
- Revisado: `tsc --noEmit` y `eslint` sin errores; probado en navegador con datos de prueba locales (escritorio y móvil): pestañas, atajos, aviso del iframe a "La isla", muestrario con PEL-0001.
- **Toca `lib/` y `next.config.ts`: necesita revisión de Luis antes de publicarse** (freno de backend).
- **Cuarto parche (pedido de Rafael):** una obra entregada aparece en la isla aunque aún no esté bautizada. `js/registry.js` → `unbaptised(o)` (título de la obra como nombre, carácter Sereno, serial fijo, semilla estable); `js/world.js` oculta el botón "Certificado" y muestra `world.unbaptised` (`js/i18n-eco.js`) en su tarjeta. El bautizo y el certificado no cambian. En el muestrario de `/penguin`, "En la isla" aparece para toda obra; "Ver certificado" sigue solo para las bautizadas.
- Probado también, con un bautizo de prueba local de PEL-0001: la isla lo muestra con su textura ("1 pingüino despierto"), la escena de tamaños funciona dentro de la ventana, sin errores de consola.
- Probado sin bautizo: la isla muestra PEL-0001 con su textura ("1 pingüino despierto").
- Revisión de Luis (PR #1), notas no bloqueantes: (1) "Colección viva" depende del Vercel de Rafael — si cae, la sección sale vacía sin romper nada; (2) cada `obras/<id>.json` pesa ~313 KB, casi todo la **textura** 3D en data-URL (la foto son ~15 KB), y va `no-store` — la isla la necesita; aligerarla es trabajo en el repo de Rafael (archivo aparte/WebP); (3) el aviso de bautizo a FormSubmit de `/pel/p.html` lo bloquea el CSP: los chips apuntan al `p.html` de Rafael, donde sí llega. Barra de scroll junto a "LA ISLA" (~800 px) corregida: sin `-mb-px` y con `overflow-y-hidden` + `scrollbar-width:none` en el grupo de pestañas.
- **Doble cabecera (pedido de Rafael, 07/12 tarde):** se quitó la entrada (titular + ficha; queda un `<h1>` `sr-only`). Penguin va a todo el ancho: la barra de la ventana (pestañas + atajos) es `sticky` justo debajo de la cabecera del estudio (`header.sticky`, medida con `ResizeObserver`), y el iframe mide `100svh` menos las dos cabeceras, así la página de Penguin llena la pantalla y se recorre dentro de ella; al terminar, el scroll sigue a "Colección viva". Medido: escritorio 73 + 94 px de cabecera, móvil 65 + 92 px; el iframe termina justo en el borde inferior. Claves de traducción de la entrada eliminadas.
- **Pendientes:** el aviso de bautizo de `/pel/p.html` va a FormSubmit y el CSP de `/pel` lo bloquea (los chips apuntan al sitio de Rafael, no a esta copia); la rama `isla-fase-1` sigue sin fusionar en el repo de Rafael.

### 2026-12-12 — Logos de colaboraciones en SVG (rama `fix/logos-colaboraciones-svg`)

- **`public/brand/gerardo-campos/collaborations/<slug>.svg` (NUEVO, 15 archivos):** logos transparentes, sin rectángulo de fondo ni raster embebido, viewBox recortado al contenido. Oficiales (Wikimedia / worldvectorlogo, limpiados con svgo): `pepsi`, `hard-rock`, `renaissance`, `marriott` (identidad actual, la M), `empresas-polar`. Vectorizados desde el WebP de Storage (escalado ×4–×8, fondo quitado, colores reducidos a los del logo, una traza vtracer por color): `art-basel-miami`, `bancamiga`, `bodegas-pomar`, `fospuca`, `polarbox`, `relajate`, `ron-cacique`, `ron-carupano` (sin el fondo azul marino), `rsb-swimwear`, `the-private-collections`. **Piden original mejor:** `fospuca` (fuente 183 px, bordes irregulares) y `ron-carupano` (el escudo pierde detalle).
- **`lib/public/collab-logos.ts` (NUEVO):** `resolveCollabLogo(imageUrl)` → `{ src, aspect } | null`. Si `exhibitions.image_url` termina en `/collaborations/<slug>.<ext>` y el slug está en el mapa, devuelve el SVG local y su proporción; si no, la URL tal cual (`aspect: null`). **La base de producción no cambia:** al subir un logo nuevo en el admin con otro slug, se ve el archivo remoto como antes.
- `trabajos/page.tsx`: `CollabItem.imageUrl` pasa a `CollabItem.logo` (vía `resolveCollabLogo`).
- `components/public/collab-timeline.tsx`: se quita la caja `bg-white`; el logo va sobre panel Lienzo (`bg-gce-canvas`), en escala de grises fuera de foco y en su color en la tarjeta activa. Sin filtro de silueta monocroma: borraba los calados de Pepsi, Hard Rock, Cacique y Fospuca. `logoWidth(aspect)` da a todos una superficie parecida (~22 % de la caja 4:3, tope 82 % de ancho y 66 % de alto). SVG con `unoptimized` (next/image no optimiza SVG).
- Sin cambios: orden, datos y estructura de la línea de tiempo.
- Revisado: `tsc --noEmit` y `eslint` de los archivos tocados sin errores. `next build` compila y pasa TypeScript; se detiene al prerenderizar `/sitemap.xml` por falta de `SUPABASE_SERVICE_ROLE_KEY` en la máquina donde se hizo (sin `.env`). **No probado:** `/trabajos` en navegador con datos reales.

### 2026-12-04 — Diario sincronizado con Instagram (rama `diseno/diario-instagram`, requiere revisión de Luis)

- **`lib/public/instagram.ts` (NUEVO, server-only):** `getInstagramPosts(artistId, limit)` lee `graph.instagram.com/me/media` (caché 1 h, tag `instagram`), solo acepta fotos de `cdninstagram.com`/`fbcdn.net` y enlaces de `instagram.com`, ordena de la más reciente a la más antigua; ante cualquier fallo devuelve `[]`. `getInstagramToken(artistId)`: llave de `instagram_credentials` si no caducó, si no `INSTAGRAM_ACCESS_TOKEN`.
- **`app/api/cron/instagram-refresh/route.ts` (NUEVO):** cron semanal (`vercel.json`, lunes 09:30 UTC) con `CRON_SECRET`; renueva la llave cuando faltan < 30 días o solo existe la semilla, y la guarda en la tabla. Nunca imprime la llave.
- **Migración `20261204120000_instagram_credentials.sql` (NUEVA):** `instagram_credentials(artist_id pk, access_token, expires_at, updated_at)`, RLS sin policies (solo service role). Tipos añadidos a `lib/supabase/database.types.ts`.
- **`next.config.ts`:** `remotePatterns` y CSP `img-src` para `*.cdninstagram.com` y `*.fbcdn.net` (con `unoptimized: true` desde el 4-dic las fotos se cargan directo en el navegador; sin el CSP saldrían bloqueadas).
- **Portada, sección 04 · Diario:** con publicaciones → grilla de 6 enlazadas a cada publicación, fecha visible, texto al pasar/enfocar, marca de video o carrusel; sin publicaciones → las 6 imágenes fijas de antes. El botón `@gerardoecampos →` estaba oculto (`hidden`) y ahora se ve.
- `.env.example`: `INSTAGRAM_ACCESS_TOKEN`. Pasos de configuración: `docs/INSTAGRAM.md`.
- Revisado: `tsc --noEmit` y `eslint` sin errores. **No probado** contra Instagram real (falta la llave).
