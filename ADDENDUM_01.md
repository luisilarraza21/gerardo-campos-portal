# ADDENDUM_01.md — Reenfoque y nuevas funcionalidades

> Este documento **extiende y reenfoca** el `PROJECT.md` original. No lo reemplaza. Si hay conflicto entre algo de este addendum y el PROJECT.md, **este addendum tiene prioridad**.

---

## 1. Cambio de alcance comercial

El proyecto se reestructuró comercialmente. El alcance original de $3.500 USD se redujo a **$1.000 USD de honorarios profesionales (mano de obra de Innova)**. El plazo de entrega pasa de 90 a **45-60 días**.

### Qué implica esto técnicamente

- Todo lo construido hasta ahora **se mantiene válido**: stack, modelo de datos, arquitectura multi-tenant, sistema de auth, panel admin, sitio público.
- **NO se borra ni rehace nada de lo ya hecho.**
- Lo que cambia es el **foco del sprint actual** y se suman **dos funcionalidades nuevas grandes** (eventos con reservas + tienda preparada).
- Las funcionalidades de hardware (NFC) y pasarela real se mueven a **fases futuras pagadas aparte**, no se descartan.

---

## 2. Lo que se construye en este sprint (45-60 días)

Marcado contra el roadmap del PROJECT.md original:

| Fase original | Estado en este sprint |
|---|---|
| Fase 0 — Setup | ✅ Se mantiene |
| Fase 1 — Modelo de datos + auth | ✅ Se mantiene + extensiones (ver §4) |
| Fase 2 — Panel admin: obras y colecciones | ✅ Se mantiene |
| Fase 3 — Sitio público del artista | ✅ Se mantiene + nuevas secciones (ver §3) |
| Fase 4 — Sistema de certificación | ⚠️ **Solo estructura preparada, sin criptografía real** |
| Fase 5 — Transferencias y propietarios | ⚠️ **Solo estructura preparada en BD, sin UI** |
| Fase 6 — Polish y deploy | ✅ Se mantiene |
| Fase 7 — Integración del hardware | ❌ **Fuera de este sprint** |
| **NUEVA Fase 8 — Eventos y reservas** | ✅ Se agrega (ver §5) |
| **NUEVA Fase 9 — Tienda preparada + checkout** | ✅ Se agrega (ver §6) |
| **NUEVA Fase 10 — PWA** | ✅ Se agrega (ver §7) |

---

## 3. Nuevas secciones del sitio público

Se agregan tres rutas nuevas al sitio público (manteniendo el resto definido en el PROJECT.md original):

```
/[locale]/[artist]/
├── ... (todo lo existente del PROJECT.md original)
├── historia/        → Bio + trayectoria del artista (ya estaba en /sobre, se renombra)
├── trabajos/        → Sección dedicada a colaboraciones de marca, exhibiciones y prensa
├── eventos/
│   ├── /            → Listado público de eventos
│   └── [slug]/      → Detalle del evento + formulario de reserva
├── certificados/    → Sección dedicada para visualizar firmas digitales (placeholder activable)
└── tienda/
    ├── /            → Catálogo de obras a la venta
    └── checkout/    → Formulario de compra (sin pasarela real activa)
```

La sección `/sobre` del PROJECT.md original se renombra a `/historia` o se mantiene como alias.

---

## 4. Extensión del modelo de datos

Las tablas `artists`, `collections`, `works`, `tokens`, `owners`, `ownership_records`, `verifications`, `exhibitions`, `inquiries` del PROJECT.md original **se mantienen tal cual**.

Se agregan estas tablas nuevas:

```sql
-- Eventos del artista
create table events (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade,
  slug text not null,
  title_es text not null,
  title_en text,
  description_es text,
  description_en text,
  cover_image_url text,
  event_type text default 'workshop',         -- 'workshop' | 'opening' | 'talk' | 'exhibition'
  starts_at timestamptz not null,
  ends_at timestamptz,
  duration_minutes int,
  venue text,
  address text,
  city text default 'Caracas',
  country text default 'Venezuela',
  max_capacity int not null,
  current_reservations int default 0,
  price_usd numeric default 0,
  requires_payment boolean default false,
  what_to_bring text,
  what_includes text,
  -- Configuración de emails
  confirmation_email_subject text,
  confirmation_email_body text,
  post_event_email_enabled boolean default true,
  post_event_email_subject text,
  post_event_email_body text,
  post_event_coupon_code text,
  post_event_coupon_discount text,
  --
  is_published boolean default false,
  created_at timestamptz default now(),
  unique(artist_id, slug)
);

-- Reservas a eventos
create table reservations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references events(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  attendees_count int default 1,
  message text,
  status text default 'confirmed',             -- 'confirmed' | 'cancelled' | 'attended' | 'no-show'
  reservation_code text unique not null,       -- ej: "GC-A4B7"
  payment_status text default 'free',          -- 'free' | 'pending' | 'paid' | 'refunded'
  payment_amount numeric default 0,
  payment_reference text,
  confirmation_email_sent_at timestamptz,
  post_event_email_sent_at timestamptz,
  created_at timestamptz default now()
);

-- Milestones (trabajos importantes: marcas, exhibiciones, prensa) — extiende exhibitions
-- NOTA: La tabla `exhibitions` del PROJECT.md original ya cubre esto.
-- Si ya está creada, agregamos estas columnas con ALTER TABLE en vez de tabla nueva:
alter table exhibitions add column if not exists partner text;
alter table exhibitions add column if not exists is_featured boolean default false;
-- (los demás campos ya existen en la tabla original)

-- Newsletter
create table newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade,
  email text not null,
  name text,
  locale text default 'es',
  is_active boolean default true,
  source text,                                 -- 'website' | 'event' | 'reservation'
  subscribed_at timestamptz default now(),
  unique(artist_id, email)
);

-- Órdenes de compra (fase futura, estructura preparada)
create table orders (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid references artists(id) on delete cascade,
  work_id uuid references works(id),
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text,
  buyer_country text,
  shipping_address jsonb,
  amount_usd numeric not null,
  status text default 'pending',               -- 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled'
  payment_provider text,                       -- 'stripe' | 'binance' | 'manual'
  payment_reference text,
  certificate_delivered boolean default false,
  notes text,
  created_at timestamptz default now()
);
```

### Extensiones a la tabla `works` existente

Si la tabla `works` ya está creada, agregar estas columnas vía migration:

```sql
alter table works add column if not exists price_display text default 'consult';
  -- 'public' = precio visible | 'consult' = "Consultar disponibilidad" | 'sold' = "Vendida"
alter table works add column if not exists is_for_sale boolean default false;
alter table works add column if not exists stock int default 0;
```

---

## 5. Nueva Fase 8 — Eventos y reservas (4-5 días)

Esta es la pieza más grande del nuevo alcance. Se construye **después de cerrar las fases 0-3 del PROJECT.md original**.

### Sitio público

- **`/eventos`** — listado con cards: imagen, título, fecha, lugar, cupos restantes.
- **`/eventos/[slug]`** — detalle del evento:
  - Hero con imagen + título + fecha/hora destacada.
  - Información: lugar, duración, capacidad, precio.
  - "Qué incluye" + "Qué traer".
  - **Formulario de reserva** (nombre, email, teléfono, asistentes, mensaje opcional).
  - Indicador en tiempo real de cupos disponibles.
  - Si `requires_payment=true`: aviso de que el pago se gestiona aparte.

### API

- **`POST /api/reservations`**:
  - Valida con Zod.
  - Verifica cupo en transacción atómica (`SELECT ... FOR UPDATE`).
  - Genera `reservation_code` único corto (formato: `GC-XXXX`).
  - Incrementa `current_reservations`.
  - Envía email de confirmación via Resend.
  - Devuelve código + redirige a `/eventos/[slug]/reserva-exitosa`.

### Cron job

- **`/api/cron/post-event-emails`** (Vercel Cron, diario):
  - Busca eventos con `ends_at < now()` y `post_event_email_enabled=true`.
  - Por cada reserva en estado `confirmed` o `attended` sin `post_event_email_sent_at`:
    - Renderiza template con cupón si hay.
    - Envía via Resend.
    - Marca `post_event_email_sent_at = now()`.

### Panel admin

- **`/admin/events`** — listado de eventos.
- **`/admin/events/new`** — formulario completo:
  - Datos básicos (título, descripción, imagen, fecha, lugar, capacidad).
  - Configuración de emails (asunto/cuerpo de confirmación, post-evento con cupón).
- **`/admin/events/[id]/reservations`** — listado de reservas con:
  - Filtros por estado.
  - Botones para marcar `attended` / `no-show`.
  - Exportar CSV.
  - Reenviar email manualmente.

### Plantillas de email (Resend + React Email)

Crear en `lib/email/`:

- `reservation-confirmation.tsx` — confirmación de reserva con todos los detalles + ICS adjunto.
- `post-event.tsx` — agradecimiento + cupón (si aplica).
- `inquiry-notification.tsx` — notificación interna al artista cuando entra una reserva.

Las plantillas usan la **paleta de Gerardo** (rojo, magenta, naranja, azul) y mantienen consistencia visual con el sitio.

---

## 6. Nueva Fase 9 — Tienda preparada + checkout (3 días)

### Importante: no se conecta pasarela de pago real en este sprint

Toda la estructura queda armada para que sea trivial enchufar Stripe/Binance/etc después, pero **por ahora la compra no cobra**, solo crea una orden con estado `pending` y notifica al artista.

### Sitio público

- **`/tienda`** — catálogo filtrado de `works` donde `is_for_sale=true` y `status='available'`.
  - Cards con imagen, título, precio.
  - Botón "Agregar al carrito" o "Comprar ahora".
- **Carrito** (estado local con Zustand o similar, persistido en `localStorage`):
  - Componente lateral / modal.
  - Editar cantidad (siempre 1 para obras únicas).
  - Botón "Proceder al checkout".
- **`/tienda/checkout`** — formulario:
  - Datos del comprador (nombre, email, teléfono, país).
  - Dirección de envío.
  - Resumen del pedido.
  - Aceptación de términos.
  - Botón "Solicitar compra".

### Flujo "Solicitar compra" (sin pasarela aún)

1. Crea `order` con `status='pending'`, `payment_provider='manual'`.
2. Envía email al artista con todos los datos del pedido.
3. Envía email al comprador confirmando que su solicitud fue recibida y que el artista lo contactará para coordinar pago y envío.
4. Redirige a `/tienda/gracias` con resumen.

### Adapter pattern para pasarela futura

En `lib/payments/`:

```typescript
// Interface común
interface PaymentProvider {
  createCheckout(order: Order): Promise<{ checkoutUrl: string; reference: string }>;
  verifyPayment(reference: string): Promise<{ paid: boolean; amount: number }>;
}

// Implementación actual (manual / sin pago real)
export class ManualPaymentProvider implements PaymentProvider { ... }

// Stubs preparados para activar después:
// export class StripeProvider implements PaymentProvider { ... }
// export class BinancePayProvider implements PaymentProvider { ... }
```

Cuando se decida la pasarela real, solo se implementa la clase nueva y se cambia el provider activo en `lib/payments/index.ts`. No hay que tocar el flujo de checkout.

### Importante: relación con certificados

Cuando se active la pasarela real **y** el sistema de certificación NFC esté funcionando, el flujo será:

1. Comprador paga via pasarela.
2. Sistema confirma pago.
3. Se genera certificado digital firmado.
4. Se transfiere propiedad de la obra al comprador en la BD.
5. Se envía email al comprador con link al certificado.

Por ahora **dejamos los hooks listos en `lib/payments/post-payment.ts`** pero no se ejecutan.

---

## 7. Nueva Fase 10 — PWA (incluido en cada fase, no separado)

El proyecto debe ser **instalable como aplicación móvil** desde el primer deploy. No es un add-on al final.

### Configuración

- Instalar **`next-pwa`** o **Serwist** en la Fase 0.
- Crear `public/manifest.json`:

```json
{
  "name": "Gerardo Campos The Artist",
  "short_name": "Gerardo Campos",
  "description": "Obra contemporánea — Caracas · Miami",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#0F1A14",
  "theme_color": "#C7421F",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

- Generar iconos en todas las resoluciones (192, 256, 384, 512, maskable).
- Service worker con estrategia:
  - `stale-while-revalidate` para páginas de obras y eventos.
  - `network-first` para `/admin/*` y `/api/*`.
  - `cache-first` para assets estáticos.

### UX

- Banner "Instalar app" en mobile cuando se cumplen criterios PWA (después de 2 visitas o 30 segundos en sitio).
- Botón "Agregar a inicio" en el menú del artista.

### Verificación

- En cada fase, validar con Lighthouse que el score PWA sigue siendo verde.
- Probar instalación real en iPhone (Safari) y Android (Chrome) antes de cerrar el sprint.

---

## 8. Lo que se posterga (fase futura, fuera del contrato actual)

Estas piezas **no se construyen ni se prueban en este sprint**, pero la arquitectura las soporta:

| Pieza | Estado | Cuándo se activa |
|---|---|---|
| Programación real de chips NTAG424 DNA | Estructura BD lista (tabla `tokens`) | Cuando el artista decida invertir en chips y se contrate fase nueva |
| Firma criptográfica real (Ed25519) | Stubs en `lib/crypto/` | Junto con la programación de chips |
| Verificación SUN para NFC | Endpoint `/api/verify` preparado | Junto con la programación de chips |
| Pasarela de pago real (Stripe/Binance) | Adapter pattern listo | Cuando se decida proveedor y se contrate fase nueva |
| Entrega automática de certificado al comprador | Hooks preparados en `lib/payments/post-payment.ts` | Cuando pasarela + chips estén activos |
| Onboarding público de otros artistas | BD multi-tenant ya | Cuando se decida abrir el producto |

**Costos de hardware (chips NFC, sellos tamper-evident, lectores, courier) los asume el artista directamente cuando se decida activar.** Innova solo cobra mano de obra de integración.

---

## 9. Cambios al roadmap original

El roadmap del PROJECT.md original queda actualizado así para este sprint de 45-60 días:

```
Sprint 1 (contrato actual · $1.000 USD · 45-60 días)
├── Fase 0  · Setup (1-2 días)                       ✅ Mantener
├── Fase 1  · Modelo de datos + auth (2 días)        ✅ Mantener + tablas nuevas §4
├── Fase 2  · Panel admin: obras + colecciones (4d)  ✅ Mantener
├── Fase 3  · Sitio público (5d)                     ✅ Mantener + secciones §3
├── Fase 8  · Eventos y reservas (4-5d)              🆕 Ver §5
├── Fase 9  · Tienda + checkout preparados (3d)      🆕 Ver §6
├── Fase 4  · Sección certificados placeholder (1d)  ⚠️ Reducida (solo UI, sin crypto)
└── Fase 6  · Polish + deploy + PWA (3d)             ✅ Mantener + PWA §7

Total: 23-26 días de desarrollo activo
Buffer: ~20-37 días para revisiones del cliente, ajustes, contenido real

Sprint futuro (cotización aparte)
├── Activación de firma digital + chips NFC
├── Pasarela de pago real
├── Transferencias de propiedad (UI completa)
└── Onboarding de otros artistas
```

---

## 10. Reglas adicionales para Claude Code

Sumadas a las del PROJECT.md original:

1. **No empieces a programar chips o firma criptográfica real.** Eso es fase futura. Dejá los stubs y comentarios `TODO: activar en Fase X`.
2. **No conectes Stripe, Binance, ni ninguna pasarela real.** El checkout actual solo crea orden `pending` y manda email.
3. **PWA es ley desde Fase 0.** No es "lo dejamos para el final".
4. **Eventos y reservas son el corazón de este sprint.** Si te queda corto el tiempo en otro lado, recortá ahí antes que en eventos.
5. **Mobile-first sigue siendo ley.** Los formularios de reserva tienen que funcionar perfecto en celular.
6. **Cada reserva exitosa dispara email vía Resend.** Sin email funcionando, la fase 8 no se da por cerrada.
7. **El precio en `works` se muestra según `price_display`**:
   - `'public'` → muestra valor en USD
   - `'consult'` → muestra "Consultar disponibilidad" con CTA a inquiry
   - `'sold'` → muestra "Vendida" en gris
8. **Cuando termine este sprint, dejá el código preparado para los stubs futuros**, pero no los implementes.
