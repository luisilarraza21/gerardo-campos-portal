/**
 * POST /api/reservations
 *
 * Body JSON:
 *   { artist_slug, event_slug, name, email, phone?, attendees, message? }
 *
 * Llama al RPC create_reservation (atomic SELECT FOR UPDATE + insert).
 * Si todo OK, envía email de confirmación con ICS adjunto.
 *
 * Errores estandarizados:
 *   400 invalid_data
 *   404 event_not_found
 *   409 cupo_lleno
 *   500 internal
 */
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateReservationCode } from "@/lib/utils/reservation-code";
import {
  buildReservationEmail,
  buildArtistReservationNotice,
} from "@/lib/email/templates/reservation";
import { sendEmail } from "@/lib/email/client";

export const dynamic = "force-dynamic";

const schema = z.object({
  artist_slug: z.string().min(1).max(80),
  event_slug: z.string().min(1).max(80),
  name: z.string().min(1).max(160),
  email: z.string().email(),
  phone: z.string().max(40).optional().nullable(),
  attendees: z.coerce.number().int().min(1).max(20),
  message: z.string().max(2000).optional().nullable(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json" },
      { status: 400 },
    );
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_data", details: parsed.error.issues },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const admin = createAdminClient();

  // Resolver artist + event
  const { data: artist } = await admin
    .from("artists")
    .select("id, name, email")
    .eq("slug", data.artist_slug)
    .maybeSingle();
  if (!artist) {
    return NextResponse.json({ error: "artist_not_found" }, { status: 404 });
  }
  const { data: event } = await admin
    .from("events")
    .select("id, slug, title_es, title_en, starts_at, venue, city, requires_payment, price_usd")
    .eq("artist_id", artist.id)
    .eq("slug", data.event_slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!event) {
    return NextResponse.json({ error: "event_not_found" }, { status: 404 });
  }

  // Llamar al RPC atómico
  const code = generateReservationCode(artist.name);
  const { data: reservation, error: rpcErr } = await admin.rpc(
    "create_reservation",
    {
      p_event_id: event.id,
      p_name: data.name,
      p_email: data.email,
      p_phone: data.phone ?? "",
      p_attendees: data.attendees,
      p_message: data.message ?? "",
      p_code: code,
    },
  );

  if (rpcErr) {
    if (rpcErr.message.includes("CUPO_LLENO")) {
      return NextResponse.json({ error: "cupo_lleno" }, { status: 409 });
    }
    if (rpcErr.message.includes("EVENT_NOT_PUBLISHED")) {
      return NextResponse.json({ error: "event_not_published" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "internal", message: rpcErr.message },
      { status: 500 },
    );
  }

  const startsAt = new Date(event.starts_at);
  const endsAt =
    "ends_at" in event && event.ends_at
      ? new Date(event.ends_at as string)
      : null;
  const priceTotal = Number(event.price_usd) * data.attendees;

  // 1) Email al CLIENTE con .ics METHOD:REQUEST (Gmail lo agrega al
  //    calendario del cliente automáticamente).
  const client = buildReservationEmail({
    name: data.name,
    email: data.email,
    eventTitle: event.title_es,
    startsAt,
    endsAt,
    venue: event.venue,
    city: event.city,
    reservationCode: code,
    attendees: data.attendees,
    requiresPayment: event.requires_payment,
    priceTotal,
    artistName: artist.name,
    artistEmail: artist.email,
  });

  const clientResult = await sendEmail({
    to: data.email,
    subject: client.subject,
    html: client.html,
    text: client.text,
    replyTo: artist.email,
    attachments: [
      {
        filename: `${code}.ics`,
        content: Buffer.from(client.ics, "utf8").toString("base64"),
        contentType: "text/calendar; method=REQUEST",
      },
    ],
  });

  if (clientResult.ok) {
    await admin
      .from("reservations")
      .update({ confirmation_email_sent_at: new Date().toISOString() })
      .eq("id", (reservation as { id: string }).id);
  }

  // 2) Email al ARTISTA con .ics METHOD:REQUEST. Si recibe en Gmail,
  //    el evento se agrega solo a su Google Calendar. Sin Cloud Console.
  const artistMail = buildArtistReservationNotice({
    artistName: artist.name,
    artistEmail: artist.email,
    eventTitle: event.title_es,
    startsAt,
    endsAt,
    venue: event.venue,
    city: event.city,
    attendeeName: data.name,
    attendeeEmail: data.email,
    attendeePhone: data.phone ?? null,
    attendees: data.attendees,
    reservationCode: code,
    message: data.message ?? null,
    priceTotal,
    requiresPayment: event.requires_payment,
  });

  // Fire-and-forget — si falla, no rompemos la reserva
  await sendEmail({
    to: artist.email,
    subject: artistMail.subject,
    html: artistMail.html,
    text: artistMail.text,
    replyTo: data.email,
    attachments: [
      {
        filename: `${code}.ics`,
        content: Buffer.from(artistMail.ics, "utf8").toString("base64"),
        contentType: "text/calendar; method=REQUEST",
      },
    ],
  });

  return NextResponse.json({
    ok: true,
    reservation_code: code,
    email_sent: clientResult.ok,
  });
}
