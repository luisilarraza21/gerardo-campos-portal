# BRAND.md — Sistema de Identidad Visual Gerardo Campos Estudio

> **Source of truth.** Esta es la regla #1 del proyecto en lo visual. Cualquier color, tipografía, espaciado o composición que no esté aquí está prohibido.
>
> Basado en el manual oficial `Identidad Visual GDE.pdf` (REF: GCE-ID-001, Mayo 2026), diseñado por Reynaldo Quintana (@naldotoon) en exclusiva para Gerardo Campos Estudio.
>
> Última actualización: 2026-06-02

---

## 0. Lectura obligatoria

Antes de tocar cualquier estilo del sitio público, leer este archivo completo. Si tu cambio no respeta una regla acá listada, **no se hace**. No hay excepciones por "se ve bien" ni "es solo un detalle".

---

## 1. Manifiesto — ADN de la marca

**"NO FAKE ART."**

Gerardo Campos Estudio no es un espacio de creación: es un laboratorio donde se materializan sueños. Filosofía profundamente colaborativa, rechazando la idea del espectador pasivo. **Brutalista + sofisticada. Ingeniero + artista. Frialdad industrial + elegancia contemporánea.**

Frases de anclaje visual permitidas (uso en pósters, hero, cabeceras):

- `NO FAKE ART`
- `THE CHESS OF LIFE`
- `THE ENDLESS LOVE / PROJECT`
- `SUEÑOS, INGENIERÍA Y ARTE CONTEMPORÁNEO`
- `CREANDO PARA EL FUTURO`

---

## 2. Paleta cromática oficial — Capítulo 3 del manual

**ESTAS SON LAS ÚNICAS 5 FAMILIAS DE COLOR. NO INVENTAR NINGUNA MÁS.**

| Token interno | Nombre oficial | Rol | Pantone | HEX | RGB | CMYK |
|---|---|---|---|---|---|---|
| `--gce-structure` | **LA ESTRUCTURA** (Base Absoluta) | Fondo dominante (oscuro) | Black 6 C | `#101820` | 16 / 24 / 32 | 100 / 79 / 44 / 93 |
| `--gce-canvas` | **EL LIENZO** (Espacio de Respiro) | Blanco hueso | 11-0601 TCX | `#F4F5F0` | 244 / 245 / 240 | 2 / 1 / 3 / 0 |
| `--gce-accent` | **EL ADN DEL ARTISTA** (Acento Principal) | Teal — color brand | 326 C | `#00B2A9` | 0 / 178 / 169 | 81 / 0 / 39 / 0 |
| `--gce-concrete` | **EL CONCRETO** (Soporte Industrial) | Gris medio neutro | Cool Gray 4 C | `#B1B3B3` | 177 / 179 / 179 | 12 / 8 / 9 / 23 |
| `--gce-depth` | **LA PROFUNDIDAD** (Micro-Acento Exclusivo) | Magenta vino reservado | 229 C | `#7F0D63` | 127 / 13 / 99 | 45 / 100 / 20 / 40 |

### Reglas de uso de la paleta

- **`#101820` es el fondo dominante.** El sitio público debe sentirse oscuro y brutalist, no claro y atelier.
- **`#F4F5F0` (lienzo)** se usa para superficies tipo "papel" / tarjeta / mockup. Nunca como fondo de página principal.
- **`#00B2A9` (teal)** es el color de marca. Se usa en botones primarios, links de acción, dots de calendario, borders activos, isotipo. Nunca diluido a tints "pastel" — siempre saturado.
- **`#B1B3B3` (concreto)** es solo para soporte (líneas técnicas, gris de UI, separadores, texto desactivado). No como background grande.
- **`#7F0D63` (profundidad)** es **micro-acento exclusivo**. Se usa solo para detalles puntuales (un stamp, un destacado raro, badges de edición limitada). No es color de UI general. Como mucho 1 instancia por pantalla.

### Colores PROHIBIDOS — nunca aparecen en el producto

- ❌ **Naranja, terracota, ocre, mostaza** — cualquier tono cálido amarillo-rojo.
- ❌ Verde salvia, oliva, ni ningún verde que no sea el teal.
- ❌ Violeta lavanda, lila, púrpura claro — solo está permitido el magenta vino `#7F0D63`.
- ❌ Azul cobalto, navy, cualquier azul que no sea negro-azulado `#101820`.
- ❌ Rosa, coral, salmón, beige, crema cálido.
- ❌ Cualquier gradiente multicolor (excepto bicolor estructura-acento puntual).
- ❌ Cualquier color "vibrante por inventiva" que no esté en la tabla anterior.

> Si necesitás distinguir 4 tipos de algo (ej. tipos de experiencia en el calendario), usá: `accent (teal)`, `canvas (hueso)`, `concrete (gris)`, `depth (magenta)`. Si necesitás más distinciones, replanteá la jerarquía — el sistema solo tiene 5 colores.

---

## 3. Sistema tipográfico — Capítulo 4 del manual

### 3.1 Anton Regular — Tipografía Principal (Titulares y Manifiestos)

- **Aplicación exclusiva:** mayúsculas.
- Titulares de gran formato, palabras de anclaje visual (`NO FAKE ART`, `THE CHESS OF LIFE`), portadas.
- Bloque de concreto industrial-urbano. Estructura ultra condensada, pesada, trazos masivos.
- En CSS: `font-family: var(--font-anton)`, ya cargada vía `next/font/google` en `app/layout.tsx`.
- Atajos: utilidad `.display` definida en `globals.css`.

### 3.2 Satoshi Medium — Tipografía Secundaria y Cuerpo

- **Subtítulos / detalles técnicos:** MAYÚSCULAS + `letter-spacing: 0.2em` (tracking +200, mínimo +0.18em). Genera línea técnica elegante.
- **Bloques de texto / descripciones:** caja minúscula regular, sin tracking exagerado. Tracking normal.
- Familia de respaldo: Inter, Geist Sans (ya cargadas). Cuando Satoshi no esté disponible, usar Geist Sans medium.
- En CSS: `font-family: var(--font-satoshi), var(--font-geist-sans)`.

### Tipografías prohibidas

- ❌ Serif (Fraunces, Playfair, etc.) — no entran en el sistema.
- ❌ Italic / cursivas de cualquier tipo — no entran.
- ❌ Decorativas, script, slab — no entran.

---

## 4. Logo — Capítulos 1 y 2 del manual

### 4.1 Versiones autorizadas (todas en `/public/brand/gerardo-campos/`)

| Versión | Archivo | Uso |
|---|---|---|
| Logotipo Institucional (1.1) | `logo-horizontal-color.png` | Cabeceras web, papelería principal, fachadas, empaques |
| Isologo Secundario (1.2) | `logo-compact-color.png` | Etiquetas textiles, espacios cuadrados, sellos digitales |
| Logo solo wordmark con badge | `logo-wordmark-badge-color.png` | Cuando el isotipo no aporta |
| Sello de marca | `logo-badge-color.png` | Sello aislado |
| Isotipo | `logo-isotype-color.png` | Favicons, marcas de agua, watermarks |
| Firma tipográfica | `logo-wordmark-color.png` | Cuando se quiere solo el texto sin badge |

Cada versión también existe en **blanco** (`-white.png`, para fondos teal/oscuros) y **negro** (`-black.png`, para impresión monocroma).

### 4.2 Área de protección (Capítulo 2.1)

`X` = altura total de la palabra `ESTUDIO` en el bloque tipográfico principal. Espacio de respiro mínimo: `1X` en cada lado del logo, libre de texto, gráficos, bordes de página o imágenes.

### 4.3 USOS INCORRECTOS — PROHIBIDOS (Capítulo 2.3)

Cualquiera de estas alteraciones **invalida el uso de la marca**:

1. ❌ **Distorsión de proporciones** (estirar, comprimir, escalar no uniforme).
2. ❌ **Alteración cromática** — nunca cambiar el color del logo. Solo se usan las versiones color (teal), blanco o negro provistas.
3. ❌ **Modificación estructural** — no agregar/quitar elementos del logo, ni mover el badge.
4. ❌ **Sustitución tipográfica** — no recrear el logo con otra fuente.
5. ❌ **Fondos complejos y bajo contraste** — no poner el logo sobre fotos texturizadas o fondos que no garanticen contraste.
6. ❌ **Efectos visuales innecesarios (FX)** — sin sombras dramáticas, brillos, glow, outlines, 3D, gradientes sobre el logo.

---

## 5. Composición y estética general del sitio

### 5.1 Tono general

- **Fondo dominante oscuro** (`#101820`). El sitio público de Gerardo Campos Estudio debe sentirse como un manual de marca — frialdad industrial.
- **Mucho aire / espacio negativo.** No saturar pantallas.
- **Tipografía display gigante** en heros (Anton uppercase, 6xl-9xl).
- **Sin texturas pintorescas** — sin grain orgánico, sin manchas de óleo, sin papel kraft. Esto es streetwear de lujo, no atelier rural.
- **Bordes nítidos.** Los radios siguen el badge del logo: esquina superior-derecha redondeada (`gce-badge` utility), o esquinas rectas. No abusar de `rounded-2xl` por todo lado.

### 5.2 Acento de marca en UI

- Botón primario: fondo teal `#00B2A9`, texto blanco hueso, sin border-radius pill — esquina superior-derecha redondeada o totalmente recto.
- Botón secundario: outline teal sobre fondo oscuro.
- Link inline: color teal, sin subrayado por defecto, subrayado en hover.

### 5.3 Imaginería autorizada

- Fotos de obras reales (esculturas-pingüino, lienzos, atelier).
- Mockups de papelería del manual.
- Patrón "Linea GCE" (archivo `.ai` provisto) — uso como background en grandes áreas vacías, con opacidad reducida.

### 5.4 NO usar (de productos visuales)

- ❌ Stock photos genéricas.
- ❌ Ilustraciones tipo "flat icon" coloridas.
- ❌ Emoji decorativos.
- ❌ Gradientes multicolor.
- ❌ Sombras suaves drop-shadow tipo Material Design.

---

## 6. Aplicaciones definidas en el manual (Capítulos 5+)

El manual cubre:

- 01 INSTAGRAM — feed, stories, highlights (carpeta del Drive)
- 02 PAPELERÍA — tarjetas, sobres, hojas membretadas
- 03 STICKERS — formato físico
- 04 FIRMA DE CORREO — html signature institucional
- 05 ANIMACIONES — motion graphics del isotipo
- 06 FUENTES — archivos `.otf` de Anton y Satoshi

Para implementar cualquiera de estos, primero **descargar el contenido oficial del Drive** y respetar los archivos provistos. No recrear.

---

## 7. Crédito y autoría

> Diseño y dirección de arte: **Reynaldo Quintana** (@naldotoon)
> Año: 2026 · Caracas, Venezuela
> Contacto: naldocreativo@gmail.com
> Referencia: GCE-ID-001

Cualquier extensión del sistema visual (nuevas piezas, animaciones, ilustraciones) que no esté cubierta por este manual o sus assets debe ser validada con el director de arte antes de salir a producción.

---

## 8. Implementación técnica en este repo

- Variables CSS en `app/globals.css` mapean directamente a los nombres del manual:
  - `--gce-structure: #101820`
  - `--gce-canvas: #F4F5F0`
  - `--gce-accent: #00B2A9`
  - `--gce-concrete: #B1B3B3`
  - `--gce-depth: #7F0D63`
- Assets del logo en `/public/brand/gerardo-campos/`
- Fonts cargadas en `app/layout.tsx`: Anton (Google) + Satoshi (Fontshare, cargada como CSS link)
- Reglas de Tailwind: usar `bg-gce-structure`, `text-gce-canvas`, `border-gce-accent`, etc.

**Si vas a tocar `globals.css` o `app/layout.tsx`, leé este archivo entero antes.**
