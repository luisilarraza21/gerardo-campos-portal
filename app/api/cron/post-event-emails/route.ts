/**
 * Vercel Cron (diario) — envía emails post-evento con cupón opcional.
 *
 * Protegido por CRON_SECRET (header `authorization: Bearer <secret>`).
 * Vercel inyecta automáticamente este header desde la config del proyecto.
 *
 * Lógica:
 *  - Buscar eventos con ends_at < now() y post_event_email_enabled=true
 *  - Para cada reserva con status IN (confirmed, attended) y post_event_email_sent_at IS NULL
 *  - Renderizar template + (cupón si existe) + enviar
 *  - Marcar post_event_email_sent_at
 */
import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { buildPostEventEmail } from "@/lib/email/templates/reservation";
import { sendEmail } from "@/lib/email/client";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  // Validar CRON_SECRET
  const auth = request.headers.get("authorization");
  const expected = `Bearer ${process.env.CRON_SECRET ?? ""}`;
  if (!process.env.CRON_SECRET || auth !== expected) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const nowIso = new Date().toISOString();

  // Eventos terminados con post-email activado
  const { data: events } = await admin
    .from("events")
    .select(
      "id, title_es, ends_at, post_event_email_subject, post_event_email_body, post_event_coupon_code, post_event_coupon_discount, artists(name, email)",
    )
    .lt("ends_at", nowIso)
    .eq("post_event_email_enabled", true);

  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const event of events ?? []) {
    const artist = Array.isArray(event.artists) ? event.artists[0] : event.artists;
    if (!artist) {
      skipped++;
      continue;
    }

    // Reservas pendientes de email post-evento
    const { data: reservations } = await admin
      .from("reservations")
      .select("id, name, email, status")
      .eq("event_id", event.id)
      .in("status", ["confirmed", "attended"])
      .is("post_event_email_sent_at", null);

    for (const r of reservations ?? []) {
      const { subject, html, text } = buildPostEventEmail({
        name: r.name,
        eventTitle: event.title_es,
        artistName: artist.name,
        artistEmail: artist.email,
        customSubject: event.post_event_email_subject,
        customBody: event.post_event_email_body,
        couponCode: event.post_event_coupon_code,
        couponDiscount: event.post_event_coupon_discount,
      });
      const result = await sendEmail({
        to: r.email,
        subject,
        html,
        text,
        replyTo: artist.email,
      });
      if (result.ok) {
        await admin
          .from("reservations")
          .update({ post_event_email_sent_at: new Date().toISOString() })
          .eq("id", r.id);
        sent++;
      } else {
        failed++;
      }
    }
  }

  return NextResponse.json({ ok: true, sent, skipped, failed });
}
