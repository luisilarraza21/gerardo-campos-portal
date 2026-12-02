/**
 * POST /api/newsletter/subscribe
 * Body: { artist_slug, email, name?, locale?, source? }
 * Idempotente: UNIQUE (artist_id, email) → reactivamos si existía con is_active=false.
 */
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  artist_slug: z.string().min(1).max(80),
  email: z.string().email(),
  name: z.string().max(120).optional().nullable(),
  locale: z.enum(["es", "en"]).default("es"),
  source: z.enum(["website", "event", "reservation"]).default("website"),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_data" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: artist } = await admin
    .from("artists")
    .select("id")
    .eq("slug", parsed.data.artist_slug)
    .maybeSingle();
  if (!artist) {
    return NextResponse.json({ error: "artist_not_found" }, { status: 404 });
  }

  // Upsert: si ya existe con is_active=false, lo reactivamos.
  const { error } = await admin
    .from("newsletter_subscribers")
    .upsert(
      {
        artist_id: artist.id,
        email: parsed.data.email,
        name: parsed.data.name ?? null,
        locale: parsed.data.locale,
        source: parsed.data.source,
        is_active: true,
      },
      { onConflict: "artist_id,email" },
    );

  if (error) {
    return NextResponse.json(
      { error: "internal", message: error.message },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
