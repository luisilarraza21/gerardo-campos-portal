"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { isPlaceholderKey } from "@/lib/crypto/keys";
import { buildOwnershipPayload, signOwnership } from "@/lib/crypto/ownership";
import { sendEmail } from "@/lib/email/client";
import { buildTransferEmail } from "@/lib/email/templates/transfer";

const ACQUIRED_FROM = ["artist", "collector", "gallery"] as const;
const ACQUIRED_VIA = ["direct_sale", "auction", "gift"] as const;

const schema = z.object({
  work_id: z.string().uuid(),
  // Owner: o se elige uno existente, o se crea inline con name + email + country.
  owner_id: z.string().uuid().optional().or(z.literal("")),
  new_owner_name: z.string().max(160).optional().or(z.literal("")),
  new_owner_email: z.string().email().optional().or(z.literal("")),
  new_owner_country: z.string().max(80).optional().or(z.literal("")),
  new_owner_anonymous: z.coerce.boolean().default(false),
  acquired_at: z.string().min(1),
  acquired_from: z.enum(ACQUIRED_FROM).default("artist"),
  acquired_via: z.enum(ACQUIRED_VIA).default("direct_sale"),
  notes: z.string().max(2000).optional().or(z.literal("")),
  send_email: z.coerce.boolean().default(false),
});

/**
 * Transferencia atómica:
 *  1. Carga work + artist (con private key)
 *  2. Resuelve owner: existente o crea uno nuevo
 *  3. Cierra ownership_record actual (released_at = now())
 *  4. Crea nuevo ownership_record firmado Ed25519
 *  5. (opcional) envía email al nuevo propietario con link al certificado
 */
export async function transferWork(formData: FormData) {
  const parsed = schema.safeParse({
    work_id: formData.get("work_id"),
    owner_id: formData.get("owner_id") || undefined,
    new_owner_name: formData.get("new_owner_name") || undefined,
    new_owner_email: formData.get("new_owner_email") || undefined,
    new_owner_country: formData.get("new_owner_country") || undefined,
    new_owner_anonymous: formData.get("new_owner_anonymous") === "on",
    acquired_at: formData.get("acquired_at"),
    acquired_from: formData.get("acquired_from") || "artist",
    acquired_via: formData.get("acquired_via") || "direct_sale",
    notes: formData.get("notes") || undefined,
    send_email: formData.get("send_email") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const data = parsed.data;
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // 1. Validar work pertenece al artist
  const { data: work } = await admin
    .from("works")
    .select("id, slug, title_es, year, primary_image_url")
    .eq("id", data.work_id)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!work) return { error: "Obra no encontrada" };

  // 2. Resolver owner
  let ownerId: string | null = data.owner_id || null;
  let ownerName: string | null = null;
  let ownerEmail: string | null = null;

  if (ownerId) {
    const { data: existing } = await admin
      .from("owners")
      .select("id, name, email")
      .eq("id", ownerId)
      .maybeSingle();
    if (!existing) return { error: "Coleccionista no encontrado" };
    ownerName = existing.name;
    ownerEmail = existing.email;
  } else {
    if (!data.new_owner_name) {
      return {
        error: "Elige un coleccionista existente o completa nombre del nuevo.",
      };
    }
    const { data: created, error } = await admin
      .from("owners")
      .insert({
        name: data.new_owner_name,
        email: data.new_owner_email || null,
        country: data.new_owner_country || null,
        is_anonymous: data.new_owner_anonymous,
      })
      .select("id, name, email")
      .single();
    if (error || !created) {
      return { error: error?.message ?? "No se pudo crear el coleccionista" };
    }
    ownerId = created.id;
    ownerName = created.name;
    ownerEmail = created.email;
  }

  // 3. Cargar claves del artista
  const { data: artistRow } = await admin
    .from("artists")
    .select("private_key_encrypted, email, name")
    .eq("id", artist.id)
    .maybeSingle();
  if (!artistRow) return { error: "Artista no encontrado" };
  if (isPlaceholderKey(artistRow.private_key_encrypted)) {
    return {
      error:
        "Tu par de claves no está generado. Ven a /admin/settings primero.",
    };
  }

  const acquiredAt = new Date(data.acquired_at);

  // 4. Cerrar ownership_record actual (si hay)
  const { error: closeErr } = await admin
    .from("ownership_records")
    .update({ released_at: acquiredAt.toISOString() })
    .eq("work_id", work.id)
    .is("released_at", null);
  if (closeErr) return { error: `No se pudo cerrar registro previo: ${closeErr.message}` };

  // 5. Firmar payload y crear nuevo ownership_record
  const payload = buildOwnershipPayload({
    workId: work.id,
    ownerId: ownerId!,
    ownerName: ownerName!,
    acquiredAt,
    acquiredFrom: data.acquired_from,
    acquiredVia: data.acquired_via,
  });
  const { signatureHex } = await signOwnership(
    payload,
    artistRow.private_key_encrypted,
  );

  const { error: insertErr } = await admin.from("ownership_records").insert({
    work_id: work.id,
    owner_id: ownerId!,
    acquired_at: acquiredAt.toISOString(),
    acquired_from: data.acquired_from,
    acquired_via: data.acquired_via,
    notes: data.notes || null,
    signature: signatureHex,
  });
  if (insertErr) return { error: insertErr.message };

  // 6. Email opcional
  if (data.send_email && ownerEmail) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
    const passportUrl = `${appUrl}/passport/${artist.slug}/${work.slug}`;
    const { subject, html, text } = buildTransferEmail({
      ownerName: ownerName!,
      artistName: artistRow.name,
      workTitle: work.title_es,
      workYear: work.year,
      passportUrl,
      artistEmail: artistRow.email,
    });
    const r = await sendEmail({
      to: ownerEmail,
      subject,
      html,
      text,
      replyTo: artistRow.email,
    });
    if (!r.ok) {
      // No abortamos la transferencia si el email falla.
      console.warn("[transfer] email no enviado:", r.error);
    }
  }

  revalidatePath("/admin/transfers");
  revalidatePath("/admin/owners");
  revalidatePath(`/passport/${artist.slug}/${work.slug}`);
  redirect("/admin/transfers?success=1");
}
