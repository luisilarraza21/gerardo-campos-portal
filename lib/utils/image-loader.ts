"use client";

/**
 * Loader custom para `next/image` que usa la transformación de imágenes
 * de Supabase Storage cuando aplica. Si el src no es de Supabase Storage,
 * retorna el URL tal cual (bypass).
 *
 * Usar en obras / colecciones / eventos para servir derivadas optimizadas.
 *
 * Referencia:
 *   /storage/v1/render/image/public/<bucket>/<path>?width=&quality=
 */
import type { ImageLoaderProps } from "next/image";

export function supabaseImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  try {
    const url = new URL(src);
    // Detectar Supabase Storage public URL
    // Patrón: <host>/storage/v1/object/public/<bucket>/<path>
    const m = url.pathname.match(
      /^\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/,
    );
    if (!m) return src;
    const [, bucket, objectPath] = m;
    const target = new URL(url.toString());
    target.pathname = `/storage/v1/render/image/public/${bucket}/${objectPath}`;
    target.searchParams.set("width", String(width));
    target.searchParams.set("quality", String(quality ?? 75));
    target.searchParams.set("resize", "contain");
    return target.toString();
  } catch {
    return src;
  }
}
