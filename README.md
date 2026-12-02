# Innova · Art Passport

Plataforma multi-tenant de marca personal + certificación digital de obras de arte.
Primer tenant: **Gerardo Campos** (artista plástico venezolano).

> **Documentos clave**
> - [`PROJECT.md`](./PROJECT.md) — arquitectura, modelo de datos, roadmap original.
> - [`ADDENDUM_01.md`](./ADDENDUM_01.md) — reenfoque comercial 2026-05-19. **Manda sobre PROJECT.md cuando hay conflicto.**
> - [`DEPLOYMENT.md`](./DEPLOYMENT.md) — paso a paso para deploy a Vercel + Supabase cloud.
> - [`docs/MAP.md`](./docs/MAP.md) — mapa de nodos: cada ruta, botón, server action, tabla.
> - [`docs/STATUS.md`](./docs/STATUS.md) — estado por fase + commits + métricas.
> - [`docs/BEST_PRACTICES.md`](./docs/BEST_PRACTICES.md) — convenciones obligatorias.
> - [`AGENTS.md`](./AGENTS.md) — reglas operativas para Claude/IA y desarrolladores.

---

## Stack

Next.js 16 · TypeScript estricto · Tailwind 4 · shadcn/ui (`base-nova`) · Supabase (Auth + Postgres + Storage + RLS) · pnpm · Serwist (PWA) · next-intl 4 · Resend · `@noble/ed25519` · `@base-ui/react`.

## Arrancar en local

```bash
# 1. Levantar Supabase local (Docker)
supabase start

# 2. Reset DB con migrations + seed
supabase db reset

# 3. Dev server
pnpm dev
```

Visitar:
- **Sitio público:** http://localhost:3000 (redirige a `/es/gerardo-campos`)
- **Admin:** http://localhost:3000/admin/login (email del seed: `gerardo@innova.local`)
- **Mailpit** (emails locales): http://127.0.0.1:54324
- **Supabase Studio** (DB GUI): http://127.0.0.1:54323

## Build para producción

```bash
pnpm build   # corre next build --webpack (Serwist no soporta Turbopack todavía)
pnpm start
```

## Estado del proyecto

Sprint del ADDENDUM_01 cerrado (F0-F5 + F8 + F9 + F10 + F6 deploy-ready).
Solo resta Fase 7 (hardware NFC) que está fuera del contrato actual.

Ver detalle en [`docs/STATUS.md`](./docs/STATUS.md).

## Convenciones rápidas

- **Server Components por default.** `"use client"` solo si hay interactividad real.
- **Multi-tenancy es ley.** Toda query del admin pasa por `requireArtist()` y filtra `.eq('artist_id', artist.id)` además de RLS.
- **Validación con Zod** en todos los inputs de server actions.
- **shadcn `base-nova` no soporta `asChild`** — usar `buttonVariants()` directamente.
- **Next 16:** archivo de bordes es `proxy.ts` (no `middleware.ts`); `cookies()`/`headers()`/`params` son async.
- **Cuando crees, modifiques o elimines algo, actualizá `docs/MAP.md` y `docs/STATUS.md` en el mismo commit.** Si está en el código pero no acá, es bug.

## Deploy

Ver [`DEPLOYMENT.md`](./DEPLOYMENT.md) paso a paso. Resumen:

1. Aplicar `supabase/cloud-dump.sql` al Supabase cloud (Studio SQL editor).
2. Configurar env vars en Vercel (lista completa en DEPLOYMENT §3).
3. `git push` → Vercel auto-deploya.
