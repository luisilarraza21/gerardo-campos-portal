# Guía de trabajo — Portal Gerardo Campos

**Este repositorio es la única versión oficial del sitio.** Lo que llega a `main` sale en vivo.

## Reparto

| Estética (Prato) | Funcionamiento (Luis) |
|---|---|
| Diseño y composición de las páginas públicas (`app/[locale]/`) | Base de datos y claves |
| Componentes visuales (`components/public/`, `components/ui/`) | Admin, formularios, consultas |
| Estilos (`app/globals.css`), imágenes (`public/`) | Certificados, correos, agenda, tienda |
| Textos fijos de la interfaz (`messages/`) | Configuración y publicación |

- Respeta `BRAND.md`: solo la paleta y las tipografías oficiales.
- En las páginas, cambia el diseño y **no** las consultas de datos ni la lógica.
- Los textos de obras, experiencias y colaboraciones se editan en el admin del sitio, no aquí.

## Cómo publicar

> **Pendiente (2026-12-02): la publicación todavía no funciona.** Vercel bloquea el despliegue por
> el plan actual. Puedes trabajar y subir ramas; no pases nada a `main` hasta que Luis confirme.

1. `git pull` antes de empezar. Instala con `pnpm install` (el proyecto no usa npm).
2. Trabaja en una rama: `git checkout -b diseno/lo-que-sea`.
3. Cuando esté listo, pásalo a `main` (pull request o merge) y súbelo.
4. En la pestaña **Actions** verás "Publicar sitio". En verde y sin avisos, ya está en vivo.

No uses `git push --force` sobre `main`.

## Freno de backend

No se publica solo un cambio que toque `lib/`, `app/api/`, `app/admin/`, `app/aliados/`,
`app/passport/`, `app/brief/`, `components/admin/`, `supabase/`, `scripts/`, `.github/`,
cualquier `actions.ts` o `route.ts`, ni la configuración (`package.json`, `next.config.ts`,
`proxy.ts`, etc.). Aparece en rojo en Actions: avisa a Luis.

Después de revisarlo, Luis lo publica desde Actions → Publicar sitio → Run workflow,
marcando "revisado".

El freno protege contra descuidos; no reemplaza la revisión.

## Si algo se rompe

Deshaz el cambio con `git revert <commit>` y súbelo a `main`; se publica la versión corregida.
Si es urgente, avisa a Luis para volver a la publicación anterior desde Vercel.

## Datos y claves

No hay claves en el repositorio y no deben agregarse. Los archivos `.env*` no se suben.
Para ver el sitio con datos en tu computadora, pide a Luis un entorno de prueba.
