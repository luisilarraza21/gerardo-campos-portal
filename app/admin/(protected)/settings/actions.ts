"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  generateArtistKeypair,
  isPlaceholderKey,
} from "@/lib/crypto/keys";

const profileSchema = z.object({
  name: z.string().min(1).max(160),
  legal_name: z.string().max(160).optional().nullable().or(z.literal("")),
  tagline_es: z.string().max(200).optional().nullable().or(z.literal("")),
  tagline_en: z.string().max(200).optional().nullable().or(z.literal("")),
  bio_es: z.string().max(4000).optional().nullable().or(z.literal("")),
  bio_en: z.string().max(4000).optional().nullable().or(z.literal("")),
  primary_color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#00B2A9"),
  instagram: z.string().max(80).optional().nullable().or(z.literal("")),
  email: z.string().email(),
  signature_image_url: z
    .string()
    .url()
    .optional()
    .nullable()
    .or(z.literal("")),
});

export async function updateProfile(formData: FormData) {
  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    legal_name: formData.get("legal_name") || null,
    tagline_es: formData.get("tagline_es") || null,
    tagline_en: formData.get("tagline_en") || null,
    bio_es: formData.get("bio_es") || null,
    bio_en: formData.get("bio_en") || null,
    primary_color: formData.get("primary_color") || "#00B2A9",
    instagram: formData.get("instagram") || null,
    email: formData.get("email"),
    signature_image_url: formData.get("signature_image_url") || null,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // Si hay archivo de firma subido, lo persistimos en Storage primero.
  // Path: <artist_slug>/signature/signature-<timestamp>.<ext>
  let signatureUrl = parsed.data.signature_image_url || null;
  const sigFile = formData.get("signature_file") as File | null;
  if (sigFile && sigFile.size > 0) {
    const ext = sigFile.name.split(".").pop()?.toLowerCase() || "png";
    const path = `${artist.slug}/signature/signature-${Date.now()}.${ext}`;
    const { error: upErr } = await admin.storage
      .from("works")
      .upload(path, sigFile, { upsert: true, contentType: sigFile.type });
    if (upErr) return { error: `Storage: ${upErr.message}` };
    const { data: pub } = admin.storage.from("works").getPublicUrl(path);
    signatureUrl = pub.publicUrl;
  }

  const { error } = await admin
    .from("artists")
    .update({
      name: parsed.data.name,
      legal_name: parsed.data.legal_name || null,
      tagline_es: parsed.data.tagline_es || null,
      tagline_en: parsed.data.tagline_en || null,
      bio_es: parsed.data.bio_es || null,
      bio_en: parsed.data.bio_en || null,
      primary_color: parsed.data.primary_color,
      instagram: parsed.data.instagram || null,
      email: parsed.data.email,
      signature_image_url: signatureUrl,
    })
    .eq("id", artist.id);
  if (error) return { error: error.message };
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  return { success: true, signatureUrl };
}

/**
 * Genera (o regenera) el par Ed25519 del artista.
 * Requiere `confirm === "REGENERAR"` si ya hay una clave real,
 * porque regenerar INVALIDA todos los certificados firmados.
 */
export async function generateKeypair(formData: FormData) {
  const { supabase, artist } = await requireArtist();

  // Necesitamos service_role para escribir public_key/private_key_encrypted,
  // porque la policy de update solo cubre al owner pero estos campos son
  // sensibles → admin client + filtro explícito por artist.id.
  const admin = createAdminClient();

  const { data: current } = await admin
    .from("artists")
    .select("public_key, private_key_encrypted")
    .eq("id", artist.id)
    .maybeSingle();
  if (!current) return { error: "Artist no encontrado" };

  const alreadyHasRealKeys = !isPlaceholderKey(current.public_key);
  if (alreadyHasRealKeys) {
    const confirm = formData.get("confirm");
    if (confirm !== "REGENERAR") {
      return {
        error:
          "Ya tienes un par de claves activo. Para regenerar, escribe REGENERAR exactamente como confirmación.",
      };
    }
  }

  const { publicKeyHex, privateKeyEncrypted } = await generateArtistKeypair();

  const { error: updateErr } = await admin
    .from("artists")
    .update({
      public_key: publicKeyHex,
      private_key_encrypted: privateKeyEncrypted,
    })
    .eq("id", artist.id);

  if (updateErr) return { error: updateErr.message };

  // Si regeneramos, los certificados previos quedan inválidos.
  // Marcamos is_certified=false para que el panel y los certificados públicos
  // reflejen el cambio. (Los datos firmados quedan en certificate_payload por si
  // se quiere auditar la firma original, pero is_certified pasa a false.)
  if (alreadyHasRealKeys) {
    await admin
      .from("works")
      .update({ is_certified: false })
      .eq("artist_id", artist.id);

    // Supabase no permite checks complejos en bulk update sin policy bypass.
    // Con service_role va directo.
  }

  await supabase.auth.refreshSession();
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/admin/works");
  return { success: true, publicKeyHex };
}
