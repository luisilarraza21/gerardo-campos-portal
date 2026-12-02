<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Gerardo Campos Estudio — Reglas operativas para Claude

Antes de tocar este repo:

0. **Leé `BRAND.md` (raíz) — OBLIGATORIO.** Sistema de identidad visual oficial (REF: GCE-ID-001). Cualquier color, tipografía o composición que no esté ahí queda fuera. **PROHIBIDOS:** naranja, terracota, ocre, salvia, violeta lila, coral, beige cálido, gradientes multicolor, sombras dramáticas, fondos texturizados orgánicos. **Solo paleta oficial GCE:** `#101820` estructura, `#F4F5F0` lienzo, `#00B2A9` teal, `#B1B3B3` concreto, `#7F0D63` magenta micro-acento. **Solo tipografías:** Anton (display, uppercase) + Satoshi (body).
1. **Leé `PROJECT.md` (raíz)** — arquitectura, stack, modelo de datos, roadmap por fases.
2. **Leé `docs/BEST_PRACTICES.md`** — convenciones obligatorias (multi-tenancy, RLS, Server Components, shadcn `base-nova` sin `asChild`, i18n, etc.).
3. **Consultá `docs/MAP.md`** — mapa de nodos. Antes de crear algo, fijate si ya existe. Antes de eliminar, fijate qué lo usa.
4. **Consultá `docs/STATUS.md`** — qué fase está cerrada, qué viene, riesgos abiertos.

## Reglas de mantenimiento de docs (NO opcionales)

Cuando crees, modifiques o elimines algo del sistema:

- **`docs/MAP.md`** se actualiza en el mismo commit. Si agregás una ruta, un botón, una server action, una tabla, una policy, un componente, un helper — entra al mapa con su archivo y descripción.
- **`docs/STATUS.md`** se actualiza al cerrar cada fase: marcá 🟢, anotá el hash del commit, listá lo entregado, lo dejado fuera y los riesgos nuevos.
- **`docs/BEST_PRACTICES.md`** se actualiza cuando descubrás una nueva convención (porque algo te falló, porque encontraste documentación nueva, porque cambió una librería).

Si abrís un PR/commit que cambia código sin tocar docs, hay algo mal.

## Reglas de código (resumen — full en BEST_PRACTICES.md)

- **TypeScript estricto**, sin `any`, sin `@ts-ignore` sin justificación escrita.
- **Server Components por default**, `"use client"` solo con interactividad real.
- **Multi-tenancy es ley:** toda query del admin pasa por `requireArtist()`; toda mutación filtra `.eq('artist_id', artist.id)` además de la RLS policy.
- **Validación Zod** en todos los inputs.
- **Server Actions** para mutaciones de la propia app. Route Handlers (`route.ts`) solo para endpoints públicos (webhooks, NFC/QR callbacks, API móvil).
- **i18n vía `next-intl`** en el sitio público; en admin tolerado ES hardcodeado.
- **Mobile-first** siempre.
- **shadcn `base-nova` no soporta `asChild`** — usar `buttonVariants()` directamente sobre `<Link>`/`<DialogTrigger>`.
- **Next 16:** archivo de bordes es `proxy.ts` (no `middleware.ts`); `cookies()`/`headers()`/`params` son async.

## Trabajo por fases

- No empezar la fase N+1 si la N no está marcada 🟢 en `docs/STATUS.md`.
- Reportar al usuario qué se hizo después de cada paso significativo y esperar OK antes de avanzar.
- Si proponés cambiar el stack o agregar una dependencia pesada, **preguntá antes**.

## Entornos

- **Dev local** → `.env.local` con Supabase Docker (`http://127.0.0.1:54321`).
- **Staging/Prod** → `.env.production.local` con Supabase cloud (project ref `hyodqtztuieflzgkcfky`). Se carga solo con `NODE_ENV=production`.
- `.env.example` es la única plantilla que se commitea.
