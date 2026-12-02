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
    .from("newsletter_subscribers")
    .select("email, name, locale, source, is_active, subscribed_at")
    .eq("artist_id", artist.id)
    .order("subscribed_at", { ascending: false });

  const lines = ["email,name,locale,source,is_active,subscribed_at"];
  for (const r of rows ?? []) {
    lines.push(
      [
        r.email,
        r.name ?? "",
        r.locale ?? "es",
        r.source ?? "",
        r.is_active,
        r.subscribed_at,
      ]
        .map((v) => csvEscape(String(v)))
        .join(","),
    );
  }

  const filename = `newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(lines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}
