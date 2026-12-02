"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/client";
import { getActiveAllyByToken } from "@/lib/allies/token";
import {
  MAX_PACKAGE_REQUESTS_PER_DAY,
  PACKAGE_ITEMS,
} from "@/lib/allies/config";

const itemValues = PACKAGE_ITEMS.map((i) => i.value) as [string, ...string[]];

const schema = z.object({
  items: z
    .array(z.enum(itemValues))
    .min(1, "Elige al menos un elemento del paquete"),
  shipping_address: z
    .string()
    .trim()
    .min(8, "Indica una dirección de envío completa")
    .max(400),
  contact_phone: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(600).optional(),
});

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function requestAllyPackage(
  token: string,
  formData: FormData,
): Promise<{ error?: string; success?: boolean }> {
  // Re-validamos el token en la acción (no confiamos en que la página lo hizo).
  const ally = await getActiveAllyByToken(token);
  if (!ally) return { error: "Este enlace ya no está activo." };

  const parsed = schema.safeParse({
    items: formData.getAll("items").map(String),
    shipping_address: formData.get("shipping_address"),
    contact_phone: formData.get("contact_phone") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const admin = createAdminClient();

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("ally_requests")
    .select("id", { count: "exact", head: true })
    .eq("ally_id", ally.id)
    .gte("created_at", since);
  if ((count ?? 0) >= MAX_PACKAGE_REQUESTS_PER_DAY) {
    return {
      error:
        "Ya enviaste varias solicitudes hoy. Escríbenos directamente para coordinar.",
    };
  }

  const { error } = await admin.from("ally_requests").insert({
    ally_id: ally.id,
    artist_id: ally.artist_id,
    items: parsed.data.items,
    shipping_address: parsed.data.shipping_address,
    contact_phone: parsed.data.contact_phone ?? null,
    notes: parsed.data.notes ?? null,
  });
  if (error) return { error: "No se pudo registrar la solicitud. Inténtalo de nuevo." };

  const labels = parsed.data.items
    .map((v) => PACKAGE_ITEMS.find((i) => i.value === v)?.label ?? v)
    .join(", ");

  await sendEmail({
    to: ally.artist.email,
    subject: `Paquete gráfico solicitado — ${ally.name}`,
    text:
      `El aliado ${ally.name} solicitó un paquete gráfico.\n\n` +
      `Incluye: ${labels}\n` +
      `Envío a: ${parsed.data.shipping_address}\n` +
      (parsed.data.contact_phone ? `Teléfono: ${parsed.data.contact_phone}\n` : "") +
      (parsed.data.notes ? `Notas: ${parsed.data.notes}\n` : "") +
      `\nGestionalo desde Admin > Aliados.`,
    html:
      `<p>El aliado <strong>${esc(ally.name)}</strong> solicitó un paquete gráfico.</p>` +
      `<p><strong>Incluye:</strong> ${esc(labels)}<br/>` +
      `<strong>Envío a:</strong> ${esc(parsed.data.shipping_address)}` +
      (parsed.data.contact_phone
        ? `<br/><strong>Teléfono:</strong> ${esc(parsed.data.contact_phone)}`
        : "") +
      (parsed.data.notes ? `<br/><strong>Notas:</strong> ${esc(parsed.data.notes)}` : "") +
      `</p><p>Gestionalo desde Admin &gt; Aliados.</p>`,
  });

  return { success: true };
}
