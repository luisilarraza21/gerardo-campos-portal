"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/client";
import { briefAsText, checkBrief } from "@/lib/brief/questions";

/** Máximo de briefs por correo en 24 h (anti-spam; el form es público). */
const MAX_PER_EMAIL_PER_DAY = 5;

const payload = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
  /** Honeypot: un humano nunca lo llena. */
  hp: z.string().optional(),
});

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function submitBrief(
  input: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = payload.safeParse(input);
  if (!parsed.success) return { ok: false, error: "No pudimos leer sus respuestas." };

  // Bot: respondemos "ok" sin guardar nada.
  if (parsed.data.hp) return { ok: true };

  const checked = checkBrief(parsed.data.answers);
  if (!checked.ok) {
    return { ok: false, error: "Faltan algunas respuestas marcadas." };
  }
  const a = checked.answers as Record<string, string>;

  const admin = createAdminClient();
  const slug = process.env.NEXT_PUBLIC_DEFAULT_ARTIST_SLUG ?? "gerardo-campos";
  const { data: artist } = await admin
    .from("artists")
    .select("id, email")
    .eq("slug", slug)
    .maybeSingle();
  if (!artist) return { ok: false, error: "No se pudo registrar el brief." };

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("briefs")
    .select("id", { count: "exact", head: true })
    .eq("artist_id", artist.id)
    .ilike("email", a.email)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PER_EMAIL_PER_DAY) {
    return {
      ok: false,
      error: "Ya recibimos varios briefs de este correo hoy. Escríbanos directamente.",
    };
  }

  const { error } = await admin.from("briefs").insert({
    artist_id: artist.id,
    name: a.nombre,
    brand: a.marca,
    email: a.email,
    answers: checked.answers,
  });
  if (error) return { ok: false, error: "No se pudo registrar el brief." };

  // Aviso al estudio (no-op si RESEND_API_KEY no está configurada; el brief
  // igual queda en Admin > Briefs).
  const text = briefAsText(checked.answers);
  await sendEmail({
    to: artist.email,
    replyTo: a.email,
    subject: `Brief estratégico — ${a.marca} (${a.nombre})`,
    text: `${text}\nGestiónelo desde Admin > Briefs.`,
    html: `<pre style="font:14px/1.5 sans-serif;white-space:pre-wrap">${esc(text)}</pre><p>Gestiónelo desde Admin &gt; Briefs.</p>`,
  });

  return { ok: true };
}
