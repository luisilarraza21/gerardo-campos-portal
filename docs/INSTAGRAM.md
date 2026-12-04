# Diario de Instagram — configuración

El bloque **04 · Diario** de la portada de Gerardo muestra sus últimas 6 publicaciones de Instagram (@gerardoecampos), de la más reciente a la más antigua, cada una enlazada a su publicación. Se refresca solo cada hora. Si falta la llave o Instagram falla, se ven las 6 imágenes fijas de siempre: el sitio nunca se rompe por Instagram.

## Piezas

| Pieza | Archivo |
|---|---|
| Lectura de publicaciones (servidor, caché 1 h) | `lib/public/instagram.ts` |
| Bloque del Diario | `app/[locale]/[artist]/page.tsx` (sección 04) |
| Renovación semanal de la llave | `app/api/cron/instagram-refresh/route.ts` + `vercel.json` (lunes 09:30 UTC) |
| Llave renovada | tabla `instagram_credentials` (migración `20261204120000_instagram_credentials.sql`, sin policies: solo service role) |
| Fotos de Instagram en `next/image` | `next.config.ts` → `*.cdninstagram.com`, `*.fbcdn.net` |

## Pasos (una sola vez)

### Gerardo
1. En la app de Instagram: **Configuración → Tipo de cuenta y herramientas → Cambiar a cuenta profesional** (Creador o Empresa). Es gratis y no se pierde nada. No hace falta página de Facebook.

### Luis
1. Aplicar la migración `20261204120000_instagram_credentials.sql` en Supabase cloud.
2. En [Meta for Developers](https://developers.facebook.com/apps): crear una app tipo **Empresa**, agregar el producto **Instagram → API con inicio de sesión de Instagram** y el permiso `instagram_business_basic`.
3. En **Roles de la app → Evaluadores de Instagram**, invitar a @gerardoecampos. Gerardo acepta la invitación desde Instagram (Configuración → Apps y sitios web).
4. En **Generar tokens de acceso**, agregar la cuenta (Gerardo inicia sesión una vez) y copiar la llave de larga duración.
5. En Vercel → proyecto → **Environment Variables**: `INSTAGRAM_ACCESS_TOKEN` = esa llave (Production). Nunca en el repo ni en el chat.
6. Volver a desplegar. Desde ahí:
   - El Diario muestra las publicaciones reales.
   - El primer lunes, el cron renueva la llave y la guarda en `instagram_credentials`; desde entonces manda la tabla y se renueva sola cuando faltan menos de 30 días.

Como el sitio solo lee la cuenta del propio Gerardo, basta el **acceso estándar**: no hace falta la revisión de apps de Meta.

## Si deja de actualizarse
- Logs de Vercel: buscar `[instagram]` o `[instagram-refresh]` (nunca imprimen la llave).
- Si la llave caducó (más de 60 días sin renovarse), repetir los pasos 4 y 5 y borrar la fila de `instagram_credentials`.
- Si Gerardo cambia la contraseña de Instagram o quita la app, también hay que generar una llave nueva.
