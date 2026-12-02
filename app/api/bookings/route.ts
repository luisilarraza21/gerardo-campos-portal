/**
 * POST /api/bookings
 *
 * Body JSON:
 *   { artist_slug, experience_slug, starts_at, attendees, name, email, phone?, message? }
 *
 * Llama al RPC create_booking (atomic SELECT FOR UPDATE + capacity check).
 * Si todo OK, envía email de confirmación con ICS.
 *
 * Errores:
 *   400 invalid_data
 *   404 artist_not_found | experience_not_found
 *   409 SLOT_FULL | SLOT_BLOCKED | ATTENDEES_EXCEED_CAPACITY
 *   500 internal
 */
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { generateReservationCode } from "@/lib/utils/reservation-code";
import {
  buildBookingEmail,
  buildArtistBookingNotice,
} from "@/lib/email/templates/booking";
import { sendEmail } from "@/lib/email/client";

export const dynamic = "force-dynamic";

const schema = z.object({
  artist_slug: z.string().min(1).max(80),
  experience_slug: z.string().min(1).max(80),
  starts_at: z.string().datetime(),
  attendees: z.coerce.number().int().min(1).max(50),
  name: z.string().min(1).max(160),
  email: z.string().email(),
  phone: z.string().max(40).optional().nullable(),
  message: z.string().max(2000).optional().nullable(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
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

  // Resolver artist + experience
  const { data: artist } = await admin
    .from("artists")
    .select("id, name, email")
    .eq("slug", data.artist_slug)
    .maybeSingle();
  if (!artist) {
    return NextResponse.json({ error: "artist_not_found" }, { status: 404 });
  }

  const { data: experience } = await admin
    .from("experiences")
    .select(
      "id, slug, title_es, title_en, duration_minutes, price_usd, requires_payment, what_includes",
    )
    .eq("artist_id", artist.id)
    .eq("slug", data.experience_slug)
    .eq("is_published", true)
    .maybeSingle();
  if (!experience) {
    return NextResponse.json(
      { error: "experience_not_found" },
      { status: 404 },
    );
  }

  // Crear booking vía RPC atómico
  const code = generateReservationCode(artist.name);
  const { data: booking, error: rpcErr } = await admin.rpc("create_booking", {
    p_experience_id: experience.id,
    p_starts_at: data.starts_at,
    p_attendees: data.attendees,
    p_name: data.name,
    p_email: data.email,
    p_phone: data.phone ?? "",
    p_message: data.message ?? "",
    p_code: code,
  });

  if (rpcErr) {
    const msg = rpcErr.message;
    if (msg.includes("SLOT_FULL")) {
      return NextResponse.json({ error: "SLOT_FULL" }, { status: 409 });
    }
    if (msg.includes("SLOT_BLOCKED")) {
      return NextResponse.json({ error: "SLOT_BLOCKED" }, { status: 409 });
    }
    if (msg.includes("ATTENDEES_EXCEED_CAPACITY")) {
      return NextResponse.json(
        { error: "ATTENDEES_EXCEED_CAPACITY" },
        { status: 409 },
      );
    }
    if (msg.includes("EXPERIENCE_NOT_FOUND") || msg.includes("EXPERIENCE_NOT_PUBLISHED")) {
      return NextResponse.json(
        { error: "experience_not_found" },
        { status: 404 },
      );
    }
    return NextResponse.json(
      { error: "internal", message: msg },
      { status: 500 },
    );
  }

  const startsAt = new Date(data.starts_at);
  const endsAt = new Date(
    startsAt.getTime() + experience.duration_minutes * 60_000,
  );
  const priceTotal = Number(experience.price_usd) * data.attendees;

  // 1) Email al CLIENTE con .ics METHOD:REQUEST
  const client = buildBookingEmail({
    name: data.name,
    email: data.email,
    experienceTitle: experience.title_es,
    startsAt,
    endsAt,
    bookingCode: code,
    attendees: data.attendees,
    requiresPayment: experience.requires_payment,
    priceTotal,
    artistName: artist.name,
    artistEmail: artist.email,
    whatIncludes: experience.what_includes,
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
      .from("bookings")
      .update({ confirmation_email_sent_at: new Date().toISOString() })
      .eq("id", (booking as { id: string }).id);
  }

  // 2) Email al ARTISTA — Gmail auto-importa a su calendario
  const artistMail = buildArtistBookingNotice({
    artistName: artist.name,
    artistEmail: artist.email,
    experienceTitle: experience.title_es,
    startsAt,
    endsAt,
    attendeeName: data.name,
    attendeeEmail: data.email,
    attendeePhone: data.phone ?? null,
    attendees: data.attendees,
    bookingCode: code,
    message: data.message ?? null,
    priceTotal,
    requiresPayment: experience.requires_payment,
  });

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
    booking_code: code,
    email_sent: clientResult.ok,
  });
}
