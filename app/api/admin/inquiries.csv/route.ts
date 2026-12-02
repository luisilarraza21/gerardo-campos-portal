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
    .from("inquiries")
    .select("created_at, type, name, email, message, work_id")
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false });

  const lines = ["created_at,type,name,email,message,work_id"];
  for (const r of rows ?? []) {
    lines.push(
      [
        r.created_at,
        r.type,
        r.name,
        r.email,
        (r.message ?? "").replace(/\n/g, " "),
        r.work_id ?? "",
      ]
        .map((v) => csvEscape(String(v)))
        .join(","),
    );
  }

  const filename = `mensajes-${new Date().toISOString().slice(0, 10)}.csv`;
  return new NextResponse(lines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}
