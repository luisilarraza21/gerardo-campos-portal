import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Diario de la portada: últimas publicaciones de Instagram de Gerardo.
 *
 * Usa la API de Instagram con inicio de sesión de Instagram (cuenta
 * profesional, sin página de Facebook). La llave nunca va en el repo:
 *   1. tabla `instagram_credentials` (la renueva el cron
 *      /api/cron/instagram-refresh antes de que caduque), o
 *   2. variable INSTAGRAM_ACCESS_TOKEN de Vercel (semilla inicial).
 * Configuración paso a paso: docs/INSTAGRAM.md.
 *
 * Si falta la llave o Instagram falla, devuelve [] y la portada muestra las
 * imágenes fijas de siempre: el sitio nunca se rompe por Instagram.
 *
 * Caché: una hora. Una publicación nueva aparece sola en ≤ 1 h sin volver a
 * publicar el sitio. Las URLs de imagen de Instagram caducan, por eso no se
 * guardan: se vuelven a pedir en cada refresco.
 */

const GRAPH = "https://graph.instagram.com";
const FIELDS =
  "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
const REVALIDATE_SECONDS = 3600;

export type InstagramPost = {
  id: string;
  caption: string;
  kind: "image" | "video" | "carousel";
  imageUrl: string;
  permalink: string;
  /** ISO 8601 */
  timestamp: string;
};

type RawMedia = {
  id?: unknown;
  caption?: unknown;
  media_type?: unknown;
  media_url?: unknown;
  thumbnail_url?: unknown;
  permalink?: unknown;
  timestamp?: unknown;
};

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

/** Solo se aceptan enlaces y fotos servidos por Instagram/Meta. */
function isTrustedUrl(v: string, hosts: RegExp): boolean {
  try {
    const u = new URL(v);
    return u.protocol === "https:" && hosts.test(u.hostname);
  } catch {
    return false;
  }
}
const IMAGE_HOSTS = /(^|\.)(cdninstagram\.com|fbcdn\.net)$/;
const LINK_HOSTS = /(^|\.)instagram\.com$/;

function toPost(m: RawMedia): InstagramPost | null {
  const id = str(m.id);
  const permalink = str(m.permalink);
  const timestamp = str(m.timestamp);
  const type = str(m.media_type);
  // En videos y reels, media_url es el video: se usa la miniatura.
  const imageUrl =
    type === "VIDEO" ? str(m.thumbnail_url) : str(m.media_url);
  if (!id || !permalink || !timestamp || !imageUrl) return null;
  if (!isTrustedUrl(imageUrl, IMAGE_HOSTS)) return null;
  if (!isTrustedUrl(permalink, LINK_HOSTS)) return null;
  return {
    id,
    caption: str(m.caption) ?? "",
    kind:
      type === "VIDEO"
        ? "video"
        : type === "CAROUSEL_ALBUM"
          ? "carousel"
          : "image",
    imageUrl,
    permalink,
    timestamp,
  };
}

/**
 * Llave vigente del artista: la guardada por el cron si existe y no caducó;
 * si no, la semilla de Vercel. Devuelve null si no hay ninguna.
 */
export async function getInstagramToken(
  artistId: string,
): Promise<{ token: string; expiresAt: string | null } | null> {
  try {
    const { data } = await createAdminClient()
      .from("instagram_credentials")
      .select("access_token, expires_at")
      .eq("artist_id", artistId)
      .maybeSingle();
    if (data && Date.parse(data.expires_at) > Date.now()) {
      return { token: data.access_token, expiresAt: data.expires_at };
    }
  } catch {
    // Sin tabla o sin service role (por ejemplo en local): se usa la semilla.
  }
  const seed = process.env.INSTAGRAM_ACCESS_TOKEN;
  return seed ? { token: seed, expiresAt: null } : null;
}

export async function getInstagramPosts(
  artistId: string,
  limit = 9,
): Promise<InstagramPost[]> {
  const credentials = await getInstagramToken(artistId);
  if (!credentials) return [];
  const { token } = credentials;

  const url = new URL(`${GRAPH}/me/media`);
  url.searchParams.set("fields", FIELDS);
  url.searchParams.set("limit", String(Math.min(Math.max(limit, 1), 25)));
  url.searchParams.set("access_token", token);

  try {
    const res = await fetch(url, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ["instagram"] },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      // Sin imprimir la URL: lleva la llave.
      console.error(`[instagram] respuesta ${res.status}`);
      return [];
    }
    const body: unknown = await res.json();
    const data =
      body && typeof body === "object" && "data" in body
        ? (body as { data: unknown }).data
        : null;
    if (!Array.isArray(data)) return [];
    return data
      .map((m) => toPost(m as RawMedia))
      .filter((p): p is InstagramPost => p !== null)
      // Orden cronológico: la más reciente primero.
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, limit);
  } catch {
    console.error("[instagram] no se pudo leer el diario");
    return [];
  }
}
