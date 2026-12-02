# BEST_PRACTICES — Cómo construir esta clase de plataforma

> Síntesis de investigación 2024–2026 (mayo 2026) específica a una **plataforma multi-tenant de certificación digital de arte sobre Supabase + Next.js 16 + NFC/QR**. Cada sección lista qué hacer ✅, qué evitar ❌ y fuentes.
>
> Última actualización: 2026-05-19. Si una regla cambia o aparece nuevo conocimiento, actualizar este archivo en el mismo commit.

---

## Índice

1. [Multi-tenancy con Supabase y RLS](#1-multi-tenancy-con-supabase-y-rls)
2. [Certificación digital de arte](#2-certificación-digital-de-arte)
3. [NFC NTAG424 SUN + QR rotativo](#3-nfc-ntag424-sun--qr-rotativo)
4. [Next.js 16 App Router](#4-nextjs-16-app-router)
5. [Imágenes y Supabase Storage](#5-imágenes-y-supabase-storage)
6. [Reglas específicas del proyecto](#6-reglas-específicas-del-proyecto)

---

## 1. Multi-tenancy con Supabase y RLS

El proyecto usa **single-database, multi-schema-implicit** con `artist_id` discriminador. Cada artista es un tenant.

### ✅ Hacer

- **`tenant_id` en `app_metadata` del JWT**, no en `user_metadata`. El user puede modificar `user_metadata`; `app_metadata` solo el server.
  - *En este proyecto:* aún no usamos un `tenant_id` en JWT porque `owner_user_id` en `artists` resuelve el caso single-artist. Cuando agreguemos onboarding multi-tenant explícito (vender a otras galerías), migrar a `app_metadata.tenant_id` vía Auth Hook.
- **RLS activo en todas las tablas desde el día 1.** Sin RLS, PostgREST expone la tabla. Sin policies + RLS = inaccesible (bien). Sin RLS = filtrada (mal).
- **Defensa en profundidad:** además de la policy RLS, filtrar `.eq('artist_id', artist.id)` en cada query desde la app. Si la policy tiene un bug, esto bloquea igual. **Ya lo aplicamos** en todas las server actions de Fase 2.
- **Helpers SECURITY DEFINER + STABLE.** `is_artist_owner(uuid)` evita repetir el join. Marcado `STABLE` permite al planner cachear el resultado por consulta.
- **Composite indexes con tenant primero.** `(artist_id, created_at)`, `(artist_id, is_published)`. Un índice solo en `created_at` no se usa cuando filtrás por `artist_id`.
  - *En este proyecto:* ya tenemos `works_artist_id_idx`, `works_published_idx (artist_id, is_published)`, `collections_artist_id_idx`, etc.
- **Probar policies desde el SDK cliente**, no desde Studio. Studio entra como `postgres` y bypassa RLS — falsos positivos garantizados.

### ❌ Evitar

- `user_metadata` para `tenant_id` (lo controla el usuario).
- Pooler en modo **statement** con RLS que usa `SET LOCAL` — la variable se pierde entre statements. Usar **transaction pooling**.
- Policies con `EXISTS`/joins anidados sin filtros locales — fuerzan Seq Scan ignorando índices.
- `UPDATE`/`INSERT` con `USING` pero sin `WITH CHECK` — el usuario puede convertir filas que ve en filas que no debería poder modificar.

**Fuentes:**
- [Makerkit — Supabase RLS Best Practices](https://makerkit.dev/blog/tutorials/supabase-rls-best-practices)
- [AntStack — Optimizing RLS Performance](https://www.antstack.com/blog/optimizing-rls-performance-with-supabase/)
- [Debugg — Postgres multitenancy playbook 2025](https://debugg.ai/resources/postgres-multitenancy-rls-vs-schemas-vs-separate-dbs-performance-isolation-migration-playbook-2025)

---

## 2. Certificación digital de arte

### Componentes mínimos del certificado

Cualquier COA (Certificate of Authenticity) digital serio incluye:

1. **Identidad obra:** título, técnica, dimensiones, año, edición/tiraje.
2. **Hash inmutable** de la imagen master high-res (SHA-256).
3. **Firma criptográfica** del artista sobre el JSON canónico del payload (Ed25519 en este proyecto).
4. **Firma visual** del artista (imagen de su firma manuscrita escaneada — `artists.signature_image_url`).
5. **Historial de propiedad** auditable (`ownership_records`).
6. **ID único** de la obra + fecha de emisión del certificado.
7. **Link físico ↔ digital obligatorio** — QR o NFC sobre la obra apuntando al COA online. Sin esto, un PDF "firmado" es trivial de duplicar.

### On-chain (NFT) vs Off-chain (Ed25519) — qué elegimos y por qué

| Aspecto | NFT (blockchain) | Ed25519 off-chain (nuestro) |
|---|---|---|
| Costo por obra | Gas fees (variables, $1–50) | $0 |
| Inmutabilidad | Pública, global | Plataforma + opcional anchor (OpenTimestamps) |
| Adopción coleccionista | Requiere wallet cripto | URL + foto del NFC/QR, cero fricción |
| Lock-in | Marketplace/cadena | Nuestro stack |
| Resistencia a obra robada/falsa | **Ninguna** (cualquiera puede mintear) | Solo nosotros emitimos COA |

**Decisión:** Ed25519 off-chain. Razones: cero fricción para coleccionista (mercado real de Gerardo, no cripto-nativo), costo cero, control total. Mitigación de "plataforma como CA": publicar las public keys de los artistas, anclar hashes periódicamente en OpenTimestamps si queremos prueba externa.

### ✅ Hacer

- **Hash SHA-256 inmutable** del master file de la imagen, guardado en `works.certificate_hash`.
- **JSON canónico** antes de firmar — clave ordenada determinísticamente para que el hash sea reproducible.
- **Encriptación at-rest** de la `private_key_encrypted` con `MASTER_ENCRYPTION_KEY` (AES-256-GCM o `crypto.subtle`).
- **Publicar la `public_key`** del artista en el certificado público para que cualquiera pueda verificar la firma sin confiar en nosotros.
- **`certified_at` timestamp** firmado dentro del payload — no en una columna mutable separada.

### ❌ Evitar

- COA sin link físico (PDF firmado suelto = falsificable trivialmente).
- Confiar solo en blockchain para autenticidad sin verificación humana de la primera emisión (garbage-in, garbage-out).
- Guardar la imagen master mutable: siempre hash + master inmutable + derivadas web.
- Firmar payloads no-canónicos (`{a:1,b:2}` vs `{b:2,a:1}` darían firmas diferentes).

**Fuentes:**
- [Verisart — Our Certificates](https://verisart.com/our-certificates)
- [Verifyed — Authenticity Art Certificates 2025](https://www.verifyed.io/blog/authenticity-art-certificate)
- [Hephaestus — Digital and Physical Tagging](https://www.hephaestusanalytical.com/blog/securing-arts-authenticity-digital-and-physical-tagging-technologies)

---

## 3. NFC NTAG424 SUN + QR rotativo

### NFC SUN (Secure Unique NFC) — cómo funciona

En cada tap, el chip NTAG424 DNA genera una URL del tipo:
```
https://passport.innova.com/gerardo-campos/work-123?picc=<HEX>&cmac=<HEX>
```
- `picc` = AES-128 cifrado del UID + contador monotónico, descifrable solo con la clave AES maestra (o derivada).
- `cmac` = MAC del payload, prueba integridad.
- El **contador** debe aumentar respecto al último tap registrado. Si no aumenta → replay attack o clon → `verifications.is_valid = false`.

### ✅ Hacer

- **Diversificación de clave AES por UID**: una master key + derivación KDF → un secret AES único por chip. Comprometer un tag no compromete la flota. Guardar el secret derivado en `tokens.sun_secret`.
- **Librería:** `ntag424-js` (MxAshUp) implementa NXP AN12196 (decrypt PICCData + verify CMAC). Si pinta poco mantenida al ejecutar Fase 7, portar in-house (el spec es público).
- **Variante TagTamper** si el caso de uso es alto-valor — incluye loop conductivo, detecta si despegan el sticker.
- **Master AES key en variable de entorno cifrada o KMS**, no en código.
- **QR rotativo como fallback/alternativa** si Gerardo elige Plan B: token HMAC time-based (estilo TOTP) en el URL, válido N minutos. **No resiste clonación** (basta fotografiar) pero es más accesible.

### ❌ Evitar

- **NTAG213/215/216** estáticos para certificación. El UID es legible pero no hay firma → cualquiera con un tag writable lo clona.
- Validar solo el UID sin CMAC + contador. Cualquiera puede construir una URL con un UID conocido.
- Guardar la master AES en `.env` commiteado o en código.
- QR estático impreso como única defensa anti-falsificación (fotografía = duplicado válido).

### Tabla comparativa para la decisión NFC vs QR de Gerardo

| Criterio | NFC NTAG424 SUN | QR rotativo (HMAC) |
|---|---|---|
| Resistencia clonación | ✅ Alta | ❌ Baja |
| Costo unitario | ~$1.50–3 USD/chip | ~$0.01 (impresión) |
| Lectura | iPhone iOS 14+ y Android moderno (tap, sin app) | Cualquier cámara |
| Setup físico | Programación con lector NTAG424 (~$80 USD una vez) | Imprimir + barniz |
| Logística Venezuela | Importar 20 chips ≈ $30–40 + envío | Imprenta local |

**Fuentes:**
- [GitHub — MxAshUp/ntag424-js](https://github.com/MxAshUp/ntag424-js)
- [NXP — NTAG 424 DNA brochure](https://www.nxp.com/docs/en/brochure/NTAG424_BROCHURE.pdf)
- [ForgeStop — QR vs NFC 2025](https://www.forgestop.com/blog/qr-code-vs-nfc-for-brand-protection-whats-best-in-2025)

---

## 4. Next.js 16 App Router

### ✅ Hacer

- **Server Components por default.** `'use client'` solo cuando haya interactividad real (input controlado, listeners, animaciones).
- **`cookies()`, `headers()`, `params`, `searchParams` son async en Next 16.** Siempre `await`. Ya implementado en `lib/supabase/server.ts` y todas las páginas con `params`.
- **Server Actions para mutaciones de la propia app.** Forms, botones, eliminar. Combinar con `revalidatePath`/`revalidateTag`. Ya implementado en colecciones/obras/exhibiciones.
- **Route Handlers (`route.ts`) solo para endpoints HTTP públicos:** webhooks, API móvil, integraciones de terceros, callbacks de OAuth. Ya implementado: `/api/auth/callback`, `/api/auth/signout`. Próximamente: `/api/verify` (Fase 4) — endpoint público que validan los chips NFC/QR.
- **Re-autenticar dentro de cada Server Action y Route Handler** aunque el `proxy.ts` ya haya filtrado. El proxy es para routing, no para auth definitiva. CVE-2025-29927 demostró que confiar solo en middleware permitía bypass total vía `x-middleware-subrequest`.
  - *En este proyecto:* `requireArtist()` valida sesión + artist en cada acción.
- **`middleware.ts` → `proxy.ts`** en Next 16. Función `proxy()`, no `middleware()`. Mismo `config.matcher`. **Ya migrado** en este proyecto.
- **`experimental.serverActions.bodySizeLimit`** subido si subimos imágenes grandes — default 1 MB. Para Obras (10 MB máx) hay que subirlo. Pendiente de configurar.

### ❌ Evitar

- Usar Route Handlers como RPC desde el propio cliente cuando hay Server Action que hace lo mismo con progressive enhancement gratis.
- Confiar en `proxy.ts` (o `middleware.ts`) como única capa de auth.
- `cookies().set()` desde un Server Component (headers ya enviados). Solo desde Server Actions, Route Handlers, o el proxy/middleware.
- Acceder a `params.x` sin `await params` primero (silenciosamente roto en producción).

**Fuentes:**
- [Next.js Docs — cookies()](https://nextjs.org/docs/app/api-reference/functions/cookies)
- [Authgear — Next.js Security 2026](https://www.authgear.com/post/nextjs-security-best-practices/)
- [Makerkit — Server Actions Guide 2026](https://makerkit.dev/blog/tutorials/nextjs-server-actions)

---

## 5. Imágenes y Supabase Storage

### ✅ Hacer

- **Path: `{artist_slug}/{work_slug}/{variant}.ext`.** El primer segmento debe ser el discriminador de tenant para que `storage.foldername(name)[1]` funcione en policies. **Ya implementado** en este proyecto.
- **Buckets separados por sensibilidad** (cuando tengamos masters originales):
  - `works` — derivadas web, público, CDN (ya creado)
  - `works-master` — masters originales, privado, signed URLs (futuro — Fase 4 o pulido)
  - `certificates` — PDFs de COA si los generamos, privado (Fase 7 si QR)
- **Image transformations de Supabase** (Pro+): `width`, `height`, `quality` (20–100), `resize: cover|contain|fill`. Combinar con custom loader de `next/image`.
- **Signed URLs cortas** (5–15 min) para masters. Separar `cacheControl` del `expiresIn`: el CDN cachea independiente del token.
- **Master files:** TUS resumable uploads (hasta 50 GB). Entregar siempre derivadas en el sitio público, nunca el master directo.

### ❌ Evitar

- Path con `user_id` o `tenant_id` en segundo nivel — `foldername[1]` retorna otra cosa y la policy falla.
- Bucket público para masters con marca de agua — una vez en CDN, cacheado globalmente sin revocación.
- Signed URLs con TTL de días para contenido sensible — el edge cache puede servirlas después del expiry del token.
- Asumir AVIF disponible en Supabase transformations en mayo 2026 — verificar changelog. WebP sí está confirmado.

### Pendiente para nuestro proyecto

- **Cleanup de huérfanos:** `deleteWork` no borra archivos de Storage. Implementar trigger Postgres → función Edge, o tarea cron periódica.
- **Custom loader de `next/image`** que use transformaciones de Supabase para servir WebP optimizado.
- **`bodySizeLimit` del Server Action** subir a 11 MB para acomodar el límite de 10 MB del bucket.

**Fuentes:**
- [Supabase Docs — Image Transformations](https://supabase.com/docs/guides/storage/serving/image-transformations)
- [Supabase Docs — Storage Access Control](https://supabase.com/docs/guides/storage/security/access-control)

---

## 6. Reglas específicas del proyecto

Estas son convenciones que adoptamos en este repo. Incluirlas en cualquier PR/cambio.

### 6.1 Multi-tenancy es ley

- ❌ Nunca queries sin `artist_id` (excepto cuando explícitamente toca info pública como `artists` o `exhibitions`).
- ✅ Toda query del admin pasa por `requireArtist()`.
- ✅ Server actions filtran `.eq('artist_id', artist.id)` además de la policy.

### 6.2 Server Components por default, Client cuando hay interactividad

- ✅ Listados, layouts, formularios SSR-renderizables → Server.
- ✅ Forms con upload de archivos, dialogs, transitions → Client.
- ❌ `'use client'` "por las dudas".

### 6.3 shadcn `base-nova` no tiene `asChild`

- ❌ `<Button asChild><Link>...</Link></Button>` — no compila.
- ✅ `<Link className={buttonVariants()}>...</Link>` o `<DialogTrigger className={buttonVariants()}>`.

### 6.4 i18n: textos UI siempre desde `messages/{es,en}.json`

- ❌ Strings hardcodeadas en español o inglés en componentes públicos.
- ✅ `t('home.hero.title')` con `next-intl`.
- *Fase 1-2 (admin):* tolerado tener strings ES hardcodeadas porque el admin es solo para Gerardo y solo en español. **Fase 3 obliga la i18n real.**

### 6.5 Validación: Zod en todos los inputs

- ✅ Cada Server Action parsea con Zod antes de tocar la DB.
- ✅ Errores devueltos como `{ error: string }` para que el cliente los muestre con `toast.error`.

### 6.6 Cookies y Auth

- ✅ `await cookies()` siempre (Next 16).
- ✅ `proxy.ts` refresca sesión + redirige. **Adicionalmente** cada layout/action re-valida.
- ❌ Skip de auth en Server Actions confiando solo en proxy.

### 6.7 Mobile-first

- 70% de los coleccionistas verán el certificado desde celular.
- ✅ Diseño desde 360 px hacia arriba; agregar breakpoints solo cuando aporten.
- ❌ Diseño desktop con "mobile ajustado al final".

### 6.8 Cuando dudás: simple

- Se vende a otros artistas no técnicos.
- ✅ Menos pasos. Menos botones. Defaults sensatos.
- ❌ Configurabilidad por configurabilidad.

### 6.9 Commits

- ✅ `feat(fase-N):`, `fix:`, `chore:`, `docs:` — Conventional Commits.
- ✅ Cuerpo descriptivo con qué cambió y por qué.
- ✅ Actualizar `docs/MAP.md` y `docs/STATUS.md` en el mismo commit donde se crea/modifica algo relevante.

### 6.10 Docs son parte del código

- `docs/MAP.md` — nodos del sistema. Si está en el código pero no acá, bug.
- `docs/STATUS.md` — estado por fase. Se actualiza al cerrar cada fase.
- `docs/BEST_PRACTICES.md` — este archivo. Se actualiza cuando aparece nuevo conocimiento.

### 6.11 Uploads y formularios con Server Actions (aprendido el 2026-11-14)

- **Vercel corta cualquier petición a una función de más de 4,5 MB** con `413 FUNCTION_PAYLOAD_TOO_LARGE`, antes de que llegue a tu código. `experimental.serverActions.bodySizeLimit` en `next.config.ts` **no** sube ese tope (confirmado con una petición de prueba: 1 MB pasa, 5 MB da 413). Una Server Action que reciba fotos de cámara (varios MB c/u) se cae en producción aunque funcione en dev.
  - Hacer: reducir las fotos **en el navegador** antes de enviar (`lib/admin/compress-image.ts`, WebP ≤ 2000 px, con niveles más agresivos si no caben) y tratar 4 MB por petición como tope duro.
  - Si algún día hacen falta archivos originales pesados: subir directo del navegador a Supabase Storage con URL firmada, sin pasar por la función.
- **`<form action={fn}>` en React 19 vacía los campos no controlados cuando `fn` termina.** Si `fn` solo lanza un `startTransition` y vuelve, el formulario se borra al instante y un error de validación se lleva todo lo escrito. Usar `onSubmit` + `preventDefault()` + `new FormData(e.currentTarget)` cuando el usuario no debe perder lo que cargó.
- **Un error lanzado por una Server Action dentro de `startTransition` salta al `error.tsx`** y tira la página entera. Envolver la llamada en `try/catch` (re-lanzando los errores `NEXT_REDIRECT`) y mostrar el error junto al formulario.
- Para formularios largos de carga, guardar un borrador de texto en `localStorage` (las fotos no se pueden guardar ahí).

---

## Caveats / áreas a verificar

- **AVIF en Supabase transformations** — en mayo 2026 las fuentes dicen "WebP sí, AVIF próximamente". Verificar changelog actual antes de habilitarlo.
- **Librerías NTAG424 en Node.js** — `ntag424-js` y `node-ntag424` no muestran actividad reciente abundante. Si Plan A se aprueba, evaluar mantenimiento o portar AN12196 in-house.
- **Acoplamiento a Supabase** — RLS Postgres + Storage + Auth son específicos de Supabase. Migrar a otro proveedor implicaría reescribir auth, storage y policies. Aceptable por ahora; documentar si se vuelve un riesgo.
