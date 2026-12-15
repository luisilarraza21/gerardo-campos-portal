/**
 * Vercel Cron (semanal) — renueva la llave de Instagram del Diario.
 *
 * La llave de larga duración caduca a los 60 días; Instagram la extiende
 * otros 60 con /refresh_access_token (la llave debe tener al menos 24 h).
 * Se renueva cuando faltan menos de 30 días o cuando solo existe la semilla
 * de Vercel (INSTAGRAM_ACCESS_TOKEN), y la nueva se guarda en
 * `instagram_credentials`. Ver docs/INSTAGRAM.md.
 *
 * Protegido por CRON_SECRET, igual que post-event-emails.
 * Nunca imprime la llave.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getInstagramToken } from "@/lib/public/instagram";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const ARTIST_SLUG = "gerardo-campos";
const RENEW_BEFORE_MS = 30 * 24 * 60 * 60 * 1000;

export async function GET(request: NextRequest) {
  const auth = request.headers.get("authorization");
  const expected = `Bearer ${process.env.CRON_SECRET ?? ""}`;
  if (!process.env.CRON_SECRET || auth !== expected) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const { data: artist } = await admin
    .from("artists")
    .select("id")
    .eq("slug", ARTIST_SLUG)
    .maybeSingle();
  if (!artist) {
    return NextResponse.json({ ok: false, reason: "artist_not_found" });
  }

  const current = await getInstagramToken(artist.id);
  if (!current) {
    return NextResponse.json({ ok: true, skipped: "no_token" });
  }
  const expiresAtMs = current.expiresAt ? Date.parse(current.expiresAt) : 0;
  if (current.expiresAt && expiresAtMs - Date.now() > RENEW_BEFORE_MS) {
    return NextResponse.json({ ok: true, skipped: "not_due", expiresAt: current.expiresAt });
  }

  const url = new URL("https://graph.instagram.com/refresh_access_token");
  url.searchParams.set("grant_type", "ig_refresh_token");
  url.searchParams.set("access_token", current.token);

  let body: unknown;
  try {
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    body = await res.json();
    if (!res.ok) {
      console.error(`[instagram-refresh] respuesta ${res.status}`);
      return NextResponse.json({ ok: false, reason: `instagram_${res.status}` });
    }
  } catch {
    console.error("[instagram-refresh] Instagram no respondió");
    return NextResponse.json({ ok: false, reason: "instagram_unreachable" });
  }

  const parsed = body as { access_token?: unknown; expires_in?: unknown };
  if (typeof parsed.access_token !== "string" || typeof parsed.expires_in !== "number") {
    return NextResponse.json({ ok: false, reason: "unexpected_response" });
  }
  const expiresAt = new Date(Date.now() + parsed.expires_in * 1000).toISOString();

  const { error } = await admin.from("instagram_credentials").upsert({
    artist_id: artist.id,
    access_token: parsed.access_token,
    expires_at: expiresAt,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error(`[instagram-refresh] no se pudo guardar: ${error.message}`);
    return NextResponse.json({ ok: false, reason: "db_error" });
  }

  return NextResponse.json({ ok: true, renewed: true, expiresAt });
}
