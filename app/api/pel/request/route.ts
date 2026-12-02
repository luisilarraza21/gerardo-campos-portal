/**
 * Solicitudes del sitio embebido Penguin Endless Love (/pel).
 *
 * Endpoint público (lo llama el JS estático de Rafael, no una Server Action).
 * Reemplaza a FormSubmit. Responde `{ success: "true" }` porque eso es lo que
 * espera public/pel/js/main.js.
 */
import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/client";

/** Máximo de solicitudes por correo en 24 h (anti-spam; el endpoint es público). */
const MAX_PER_EMAIL_PER_DAY = 5;

const short = (n: number) => z.string().trim().max(n);

const body = z.object({
  _subject: short(200).optional(),
  Nombre: short(200).min(1),
  email: z.email().max(200),
  Telefono: short(60).optional(),
  Ubicacion: short(200).optional(),
  Coleccion: short(100).optional(),
  Pieza: short(200).optional(),
  Tamano: short(100).optional(),
  Acabado: short(100).optional(),
  Color: short(100).optional(),
  Superficie: short(100).optional(),
  Para: short(100).optional(),
  Grabado: short(300).optional(),
  Regalo: short(10).optional(),
  Mensaje: short(2000).optional(),
  Idioma: short(10).optional(),
});

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const fail = (status: number, message: string) =>
  NextResponse.json({ success: "false", message }, { status });

export async function POST(req: Request) {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return fail(400, "JSON inválido");
  }
  const parsed = body.safeParse(raw);
  if (!parsed.success) return fail(400, "Datos inválidos");
  const d = parsed.data;

  const admin = createAdminClient();
  const slug = process.env.NEXT_PUBLIC_DEFAULT_ARTIST_SLUG ?? "gerardo-campos";
  const { data: artist } = await admin
    .from("artists")
    .select("id, email")
    .eq("slug", slug)
    .maybeSingle();
  if (!artist) return fail(500, "No se pudo registrar la solicitud.");

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("pel_requests")
    .select("id", { count: "exact", head: true })
    .eq("artist_id", artist.id)
    .ilike("email", d.email)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_EMAIL_PER_DAY) {
    return fail(429, "Demasiadas solicitudes hoy.");
  }

  // Solo campos conocidos (sin _subject, que es de FormSubmit).
  const { _subject, ...fields } = d;
  const { error } = await admin.from("pel_requests").insert({
    artist_id: artist.id,
    name: d.Nombre,
    email: d.email,
    phone: d.Telefono || null,
    collection: d.Coleccion || null,
    piece: d.Pieza || null,
    lang: d.Idioma?.toLowerCase() || null,
    payload: fields,
  });
  if (error) return fail(500, "No se pudo registrar la solicitud.");

  // Aviso al estudio (no-op sin RESEND_API_KEY; igual queda en Admin > Penguin).
  const lines = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`);
  await sendEmail({
    to: artist.email,
    replyTo: d.email,
    subject: _subject || `Solicitud Penguin Endless Love — ${d.Nombre}`,
    text: `${lines.join("\n")}\n\nGestiónala desde Admin > Penguin.`,
    html: `<pre style="font:14px/1.5 sans-serif;white-space:pre-wrap">${esc(lines.join("\n"))}</pre><p>Gestiónala desde Admin &gt; Penguin.</p>`,
  });

  return NextResponse.json({ success: "true" });
}
