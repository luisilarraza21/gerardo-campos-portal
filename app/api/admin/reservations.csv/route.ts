/**
 * Export CSV de reservas de un evento. Requiere sesión del artist dueño.
 * GET /api/admin/reservations.csv?event=<id>
 */
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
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

  const eventId = new URL(request.url).searchParams.get("event");
  if (!eventId) {
    return NextResponse.json({ error: "missing_event" }, { status: 400 });
  }

  const admin = createAdminClient();
  // Validar pertenencia
  const { data: ev } = await admin
    .from("events")
    .select("id, title_es")
    .eq("id", eventId)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!ev) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { data: rows } = await admin
    .from("reservations")
    .select(
      "reservation_code, name, email, phone, attendees_count, status, payment_status, payment_amount, created_at, message",
    )
    .eq("event_id", eventId)
    .order("created_at", { ascending: true });

  const header = [
    "code",
    "name",
    "email",
    "phone",
    "attendees",
    "status",
    "payment_status",
    "payment_amount",
    "created_at",
    "message",
  ];
  const csvLines = [header.join(",")];
  for (const r of rows ?? []) {
    csvLines.push(
      [
        r.reservation_code,
        r.name,
        r.email,
        r.phone ?? "",
        r.attendees_count,
        r.status,
        r.payment_status,
        r.payment_amount,
        r.created_at,
        r.message ?? "",
      ]
        .map((v) => csvEscape(String(v)))
        .join(","),
    );
  }

  const filename = `reservas-${ev.title_es.replace(/[^a-z0-9-]+/gi, "-")}-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csvLines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
    },
  });
}

function csvEscape(v: string): string {
  if (v.includes(",") || v.includes('"') || v.includes("\n")) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}
