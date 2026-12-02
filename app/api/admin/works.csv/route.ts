/**
 * Export CSV de obras del artista autenticado.
 */
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function csvEscape(v: string): string {
  if (v.includes(",") || v.includes('"') || v.includes("\n")) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const { data: artist } = await supabase
    .from("artists")
    .select("id")
    .eq("owner_user_id", user.id)
    .maybeSingle();
  if (!artist) {
    return NextResponse.json({ error: "no_artist" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { data: rows } = await admin
    .from("works")
    .select(
      "slug, title_es, title_en, year, technique, width_cm, height_cm, depth_cm, edition_number, edition_total, status, price_usd, price_display, is_for_sale, is_published, is_certified, primary_image_url, description_es, description_en, inspiration, collections(slug)",
    )
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: true });

  const header = [
    "slug",
    "title_es",
    "title_en",
    "collection_slug",
    "year",
    "technique",
    "width_cm",
    "height_cm",
    "depth_cm",
    "edition_number",
    "edition_total",
    "status",
    "price_usd",
    "price_display",
    "is_for_sale",
    "is_published",
    "is_certified",
    "primary_image_url",
    "description_es",
    "description_en",
    "inspiration",
  ];
  const lines = [header.join(",")];

  for (const r of rows ?? []) {
    const col = Array.isArray(r.collections)
      ? r.collections[0]
      : (r.collections as { slug: string } | null);
    lines.push(
      [
        r.slug,
        r.title_es,
        r.title_en ?? "",
        col?.slug ?? "",
        r.year,
        r.technique ?? "",
        r.width_cm ?? "",
        r.height_cm ?? "",
        r.depth_cm ?? "",
        r.edition_number,
        r.edition_total,
        r.status,
        r.price_usd ?? "",
        r.price_display,
        r.is_for_sale,
        r.is_published,
        r.is_certified,
        r.primary_image_url,
        (r.description_es ?? "").replace(/\n/g, " "),
        (r.description_en ?? "").replace(/\n/g, " "),
        (r.inspiration ?? "").replace(/\n/g, " "),
      ]
        .map((v) => csvEscape(String(v)))
        .join(","),
    );
  }

  const filename = `obras-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(lines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}
