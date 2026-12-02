# DEPLOYMENT — Innova · Art Passport

Guía paso a paso para poner el proyecto en producción.

---

## Pre-requisitos antes de deployar

- [ ] Cuenta Vercel conectada al repo de GitHub
- [ ] Proyecto Supabase cloud creado (ya existe: ref `hyodqtztuieflzgkcfky`)
- [ ] Cuenta Resend con API key (free tier hasta 3.000 emails/mes)
- [ ] Dominio comprado y apuntado a Vercel (o usar el `.vercel.app` por default)
- [ ] Iconos PWA reales del artista (`public/icons/icon-*.png`) — reemplazan los placeholders color sólido

---

## 1. Aplicar schema al cloud Supabase

Hay dos formas. Elegir UNA.

### Opción A — Vía Supabase Studio (recomendado para deploy único)

1. Abrir https://supabase.com/dashboard/project/hyodqtztuieflzgkcfky/sql/new
2. Pegar el contenido COMPLETO de `supabase/cloud-dump.sql`
3. Click **Run**. Debería terminar sin errores rojos (los `NOTICE` amarillos son normales).
4. Verificar: en el sidebar → Tables, deberían aparecer las 13 tablas: `artists, collections, works, tokens, owners, ownership_records, verifications, exhibitions, inquiries, events, reservations, newsletter_subscribers, orders`.
5. Storage: bucket `works` debería existir como público con 10MB y formatos `image/jpeg|png|webp|avif`.

### Opción B — Vía CLI con `supabase link` (para iteraciones futuras)

1. Generar un Personal Access Token en https://supabase.com/dashboard/account/tokens
2. ```bash
   export SUPABASE_ACCESS_TOKEN=<tu-pat>
   cd C:/Users/PCELL/proyectos/innova-art-passport
   supabase link --project-ref hyodqtztuieflzgkcfky
   supabase db push
   ```
3. Para correr el seed también:
   ```bash
   supabase db push --include-seed
   ```

---

## 2. Configurar Supabase Auth en cloud

Por default, Supabase Auth manda emails desde su SMTP, que tiene rate limits bajos. Para producción:

1. Dashboard → Authentication → Email Templates → personalizar (ES + EN) — sino usa el default.
2. Authentication → URL Configuration:
   - **Site URL:** `https://<tu-dominio>` (sin slash final).
   - **Redirect URLs:** agregar `https://<tu-dominio>/api/auth/callback`.
3. Authentication → Providers → Email → confirmar que está habilitado.

---

## 3. Variables de entorno en Vercel

Project Settings → Environment Variables. Copiar los valores de `.env.production.local`.

| Variable | Valor | Scope |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://hyodqtztuieflzgkcfky.supabase.co` | Production + Preview |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `<ver .env.production.local>` | Production + Preview |
| `SUPABASE_SERVICE_ROLE_KEY` | `<ver .env.production.local>` | Production + Preview (encrypted) |
| `NEXT_PUBLIC_APP_URL` | `https://<tu-dominio>` | Production |
| `NEXT_PUBLIC_DEFAULT_ARTIST_SLUG` | `gerardo-campos` | Production + Preview |
| `MASTER_ENCRYPTION_KEY` | (ya está en `.env.production.local`) | Production (encrypted) |
| `CRON_SECRET` | (ya está en `.env.production.local`) | Production (encrypted) |
| `RESEND_API_KEY` | tu API key de Resend (`re_...`) | Production (encrypted) |

> **OJO:** No commitear `.env.production.local`. Está gitignored.
> Lo guardamos en el password manager y se copia a Vercel manualmente.

---

## 4. Configurar Resend

1. https://resend.com/api-keys → crear API key.
2. Verificar dominio remitente: Resend → Domains → agregar `innova.com` (o el que sea) y completar los registros DNS que pide (SPF + DKIM).
3. Mientras no esté verificado, Resend solo deja mandar a la dirección que se usó para crear la cuenta. Para testing está bien.

Cuando el dominio esté verificado, el `from` en `lib/email/client.ts` debería actualizarse:

```ts
const FROM_DEFAULT = "Innova · Art Passport <no-reply@TU-DOMINIO.com>";
```

---

## 5. Vercel Cron

Ya está configurado en `vercel.json`:

```json
{
  "crons": [
    { "path": "/api/cron/post-event-emails", "schedule": "0 10 * * *" }
  ]
}
```

Después del primer deploy, Vercel muestra el cron en Project → Crons. Tarda hasta 24h en arrancar. Para forzar manual:

```bash
curl -i https://<dominio>/api/cron/post-event-emails \
  -H "Authorization: Bearer $CRON_SECRET"
```

---

## 6. Dominio custom

1. Vercel → Project → Settings → Domains → add `<dominio>`.
2. Apuntar el `A` o `CNAME` desde Namecheap / proveedor según indique Vercel.
3. Vercel emite el SSL automáticamente (Let's Encrypt).
4. Actualizar `NEXT_PUBLIC_APP_URL` con el dominio final → redeploy.

---

## 7. Iconos PWA reales

Los iconos actuales en `public/icons/` son placeholders color sólido `#C7421F`.

Antes de deploy:

1. Crear logo / monograma del artista en SVG o PNG 1024×1024.
2. Generar las 5 versiones requeridas. Recomendado: https://realfavicongenerator.net/ o `pwa-asset-generator`.
3. Pisar los archivos en `public/icons/`:
   - `icon-192.png`, `icon-256.png`, `icon-384.png`, `icon-512.png`, `icon-512-maskable.png`
4. **El `icon-512-maskable.png` debe tener safe-zone** (el icono ocupa solo el 80% central) para Android adaptive icons.

---

## 8. Primer deploy

```bash
# Push a main (o la rama default del repo en Vercel)
git push origin master

# Vercel detecta el push y deploya. Build comand (auto-detectado):
#   pnpm install && pnpm build
# (que ejecuta `next build --webpack` por el script).
```

Después del deploy:

1. Visitar `https://<dominio>` → debería redirigir a `/es/gerardo-campos`.
2. Login admin: `https://<dominio>/admin/login` con el email de `artists.email`.
3. Ir a `/admin/settings` → generar par de claves Ed25519.
4. Sitio público: caminar todas las rutas (home, colecciones, obra, eventos, tienda, historia, trabajos, contacto, certificados).
5. Probar reserva de evento (debería caer mail real al inbox del comprador).
6. Probar checkout de tienda (debería caer mail al artist + al buyer).
7. Certificar una obra → visitar `/passport/<slug>/<obra-slug>` → badge verde.

---

## 9. Lighthouse / performance

Después de deploy:

```bash
npx unlighthouse --site https://<dominio>
```

Objetivos:
- **Performance:** ≥ 90 (las imágenes con `unoptimized` bajan un poco; cuando se aplique el `supabaseImageLoader` global, sube)
- **Accessibility:** ≥ 95
- **Best practices:** ≥ 90
- **SEO:** ≥ 95
- **PWA:** verde (manifest + service worker + iconos válidos)

Para probar PWA instalación real:
- **iPhone (Safari iOS 16.4+):** Share → Add to Home Screen.
- **Android (Chrome):** menú "Install app" en address bar.

---

## 10. Carga de datos reales

Una vez deployado, Gerardo (o quien tenga el login) puede cargar todo desde `/admin`:

1. `/admin/settings` — completar bio, taglines, instagram, color, firma manuscrita.
2. `/admin/collections` — crear las 4 colecciones reales.
3. `/admin/works` — subir cada obra con su imagen. Toggle "Publicar" y "En tienda" según corresponda.
4. `/admin/exhibitions` — cargar exhibiciones / prensa / colaboraciones con flag `is_featured` en los destacados.
5. `/admin/events` — agendar talleres / aperturas con cupos.
6. `/admin/works/[id]` → "Certificar obra" para las que ya tienen NFC/QR físico (Fase 7).

---

## 11. Troubleshooting

| Síntoma | Causa probable | Fix |
|---|---|---|
| 500 al certificar obra | `MASTER_ENCRYPTION_KEY` mal formateada | Verificar que sea base64 de exactamente 32 bytes |
| Emails no llegan | `RESEND_API_KEY` vacía o dominio no verificado | Resend → Domains → verificar SPF/DKIM |
| Cron no corre | `CRON_SECRET` distinta entre el endpoint y Vercel | Re-pegar el mismo valor en Project → Env Vars |
| Imágenes de obras 404 | bucket `works` no es público en cloud | Storage → bucket `works` → toggle public |
| /admin redirige en loop | Cookies de Supabase Auth no se setean | Verificar que el dominio del callback coincida con el dominio real |
| Service worker no se actualiza | Browser cacheó el viejo | DevTools → Application → Service Workers → Update |

---

## 12. Mantenimiento

- **Backups Supabase:** Dashboard → Database → Backups (free tier: 7 días automáticos).
- **Logs Vercel:** Project → Logs → Runtime Logs en tiempo real.
- **Logs Resend:** https://resend.com/emails para auditar deliverability.
- **Monitoring:** habilitar Vercel Analytics (free) cuando quieras métricas de páginas.

---

## 13. Lo que sigue (Sprint futuro, no incluido)

- Fase 7: programación de chips NFC NTAG424 DNA + verificación SUN.
- Pasarela de pago real (Stripe/Binance) — activar adapters en `lib/payments/`.
- Onboarding público de otros artistas (multi-tenant abierto).
- Notificaciones internas (cuando entra reserva o pedido → push del artist).
