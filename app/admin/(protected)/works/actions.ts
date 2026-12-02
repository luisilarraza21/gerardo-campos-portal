"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils/slug";
import type { Database } from "@/lib/supabase/database.types";
import { isPlaceholderKey } from "@/lib/crypto/keys";
import {
  buildPayload,
  hashImageFromUrl,
  signPayload,
} from "@/lib/crypto/certificate";

type WorkUpdate = Database["public"]["Tables"]["works"]["Update"];

const STATUSES = ["available", "sold", "reserved", "private"] as const;

/**
 * Política del estudio (28/11/2026): el precio de la obra es SIEMPRE a consulta
 * (depende de logística, lugar de envío y enmarcado). El precio que se escribe
 * en el admin queda guardado pero no se publica.
 * - estado vendida -> price_display 'sold' y sale de la tienda
 * - resto          -> 'consult'; si aparece en la tienda se decide con el
 *                     interruptor "en venta" (toggleForSale), no con el precio.
 */
function deriveSale(status: (typeof STATUSES)[number]) {
  return status === "sold"
    ? { priceDisplay: "sold" as const, isForSale: false }
    : { priceDisplay: "consult" as const, isForSale: undefined };
}

const schema = z.object({
  title_es: z.string().min(1, "Título en español requerido").max(160),
  title_en: z.string().max(160).optional().nullable(),
  slug: z.string().max(80).optional(),
  year: z.coerce.number().int().min(1900).max(2100),
  technique: z.string().max(160).optional().nullable(),
  width_cm: z.coerce.number().min(0).optional().nullable(),
  height_cm: z.coerce.number().min(0).optional().nullable(),
  depth_cm: z.coerce.number().min(0).optional().nullable(),
  edition_number: z.coerce.number().int().min(1).default(1),
  edition_total: z.coerce.number().int().min(1).default(1),
  collection_id: z.string().uuid().optional().nullable().or(z.literal("")),
  description_es: z.string().max(4000).optional().nullable(),
  description_en: z.string().max(4000).optional().nullable(),
  inspiration: z.string().max(2000).optional().nullable(),
  status: z.enum(STATUSES).default("available"),
  price_usd: z.coerce.number().min(0).optional().nullable(),
  is_published: z.coerce.boolean().default(false),
  primary_image_url: z.string().url().optional().nullable().or(z.literal("")),
});

function parse(formData: FormData) {
  return schema.safeParse({
    title_es: formData.get("title_es"),
    title_en: formData.get("title_en") || null,
    slug: formData.get("slug") || undefined,
    year: formData.get("year"),
    technique: formData.get("technique") || null,
    width_cm: formData.get("width_cm") || null,
    height_cm: formData.get("height_cm") || null,
    depth_cm: formData.get("depth_cm") || null,
    edition_number: formData.get("edition_number") ?? 1,
    edition_total: formData.get("edition_total") ?? 1,
    collection_id: formData.get("collection_id") || null,
    description_es: formData.get("description_es") || null,
    description_en: formData.get("description_en") || null,
    inspiration: formData.get("inspiration") || null,
    status: formData.get("status") || "available",
    price_usd: formData.get("price_usd") || null,
    is_published: formData.get("is_published") === "on",
    primary_image_url: formData.get("primary_image_url") || null,
  });
}

/**
 * Sube una imagen al bucket "works" en path works/<artist_slug>/<work_slug>/<file>.
 * Devuelve la URL pública. RLS de storage exige que el folder[0] sea el slug
 * del artista del usuario autenticado.
 */
async function uploadWorkImage(
  supabase: ReturnType<typeof createAdminClient>,
  artistSlug: string,
  workSlug: string,
  file: File,
  prefix: "primary" | "extra",
): Promise<{ url?: string; error?: string }> {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const rand = Math.random().toString(36).slice(2, 6);
  const filename = `${prefix}-${Date.now()}-${rand}.${ext}`;
  const path = `${artistSlug}/${workSlug}/${filename}`;

  const { error } = await supabase.storage
    .from("works")
    .upload(path, file, { upsert: true, contentType: file.type });

  if (error) return { error: error.message };

  const { data } = supabase.storage.from("works").getPublicUrl(path);
  return { url: data.publicUrl };
}

async function uploadPrimaryImage(
  supabase: ReturnType<typeof createAdminClient>,
  artistSlug: string,
  workSlug: string,
  file: File,
) {
  return uploadWorkImage(supabase, artistSlug, workSlug, file, "primary");
}

/**
 * Sube N imágenes adicionales (galería). Si alguna falla, las que sí
 * subieron se devuelven igual; se reportan los errores aparte.
 */
async function uploadAdditionalImages(
  supabase: ReturnType<typeof createAdminClient>,
  artistSlug: string,
  workSlug: string,
  files: File[],
): Promise<{ urls: string[]; errors: string[] }> {
  const urls: string[] = [];
  const errors: string[] = [];
  for (const f of files) {
    if (!f || f.size === 0) continue;
    const res = await uploadWorkImage(supabase, artistSlug, workSlug, f, "extra");
    if (res.url) urls.push(res.url);
    else if (res.error) errors.push(res.error);
  }
  return { urls, errors };
}

export async function createWork(formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  if (parsed.data.edition_total < parsed.data.edition_number) {
    return { error: "edition_total debe ser ≥ edition_number" };
  }

  const { db, artist } = await requireArtist();
  const supabase = db; // escrituras vía cliente admin (gateado por requireArtist)
  // slugify() SIEMPRE, incluso sobre un slug manual — nunca se guarda texto
  // libre tal cual en la columna que arma la URL pública (ver bug obra-14:
  // un slug tipeado a mano con "/" rompió el link del certificado).
  const slug = slugify(parsed.data.slug?.trim() || parsed.data.title_es);

  // Manejar imagen primaria: archivo subido o URL externa
  let primary_image_url = parsed.data.primary_image_url || "";
  const file = formData.get("primary_image") as File | null;
  if (file && file.size > 0) {
    const result = await uploadPrimaryImage(supabase, artist.slug, slug, file);
    if (result.error) return { error: `Storage: ${result.error}` };
    primary_image_url = result.url!;
  }

  if (!primary_image_url) {
    return { error: "Imagen principal requerida (sube archivo o pega URL)" };
  }

  // Galería: archivos múltiples bajo "additional_images_new"
  const additionalFiles = formData.getAll("additional_images_new") as File[];
  const gallery = await uploadAdditionalImages(
    supabase,
    artist.slug,
    slug,
    additionalFiles,
  );
  if (gallery.errors.length > 0) {
    return { error: `Storage galería: ${gallery.errors[0]}` };
  }

  const sale = deriveSale(parsed.data.status);
  const { error } = await supabase.from("works").insert({
    artist_id: artist.id,
    collection_id: parsed.data.collection_id || null,
    slug,
    title_es: parsed.data.title_es,
    title_en: parsed.data.title_en,
    year: parsed.data.year,
    technique: parsed.data.technique,
    width_cm: parsed.data.width_cm,
    height_cm: parsed.data.height_cm,
    depth_cm: parsed.data.depth_cm,
    edition_number: parsed.data.edition_number,
    edition_total: parsed.data.edition_total,
    description_es: parsed.data.description_es,
    description_en: parsed.data.description_en,
    inspiration: parsed.data.inspiration,
    status: parsed.data.status,
    price_usd: parsed.data.price_usd,
    is_published: parsed.data.is_published,
    price_display: sale.priceDisplay,
    is_for_sale: false,
    primary_image_url,
    additional_images: gallery.urls,
  });

  if (error) return { error: error.message };
  revalidatePath("/admin/works");
  redirect("/admin/works");
}

export async function updateWork(id: string, formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  if (parsed.data.edition_total < parsed.data.edition_number) {
    return { error: "edition_total debe ser ≥ edition_number" };
  }

  const { db: supabase, artist } = await requireArtist();

  const { data: existing } = await supabase
    .from("works")
    .select("is_certified, slug")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!existing) return { error: "Obra no encontrada" };

  // Mientras la obra NO esté certificada, el slug sigue al título en
  // español automáticamente (a pedido explícito — el nombre real se
  // termina de definir recién al cargar la obra). Una vez certificada, el
  // link ya puede estar impreso/grabado en un chip NFC, así que el slug se
  // congela: solo cambia si lo edita a mano, y siempre saneado con
  // slugify() (nunca se guarda texto libre — ver bug obra-14).
  const slug = existing.is_certified
    ? slugify(parsed.data.slug?.trim() || existing.slug)
    : slugify(parsed.data.title_es);

  let primary_image_url = parsed.data.primary_image_url || "";
  const file = formData.get("primary_image") as File | null;
  if (file && file.size > 0) {
    const result = await uploadPrimaryImage(supabase, artist.slug, slug, file);
    if (result.error) return { error: `Storage: ${result.error}` };
    primary_image_url = result.url!;
  }

  // Galería: URLs que se conservan + archivos nuevos a subir
  const keepUrls = formData.getAll("additional_images_keep").map(String);
  const newFiles = formData.getAll("additional_images_new") as File[];
  const gallery = await uploadAdditionalImages(
    supabase,
    artist.slug,
    slug,
    newFiles,
  );
  if (gallery.errors.length > 0) {
    return { error: `Storage galería: ${gallery.errors[0]}` };
  }
  const allImages = [...keepUrls.filter(Boolean), ...gallery.urls];

  const updateData: WorkUpdate = {
    additional_images: allImages,
    collection_id: parsed.data.collection_id || null,
    slug,
    title_es: parsed.data.title_es,
    title_en: parsed.data.title_en,
    year: parsed.data.year,
    technique: parsed.data.technique,
    width_cm: parsed.data.width_cm,
    height_cm: parsed.data.height_cm,
    depth_cm: parsed.data.depth_cm,
    edition_number: parsed.data.edition_number,
    edition_total: parsed.data.edition_total,
    description_es: parsed.data.description_es,
    description_en: parsed.data.description_en,
    inspiration: parsed.data.inspiration,
    status: parsed.data.status,
    price_usd: parsed.data.price_usd,
    is_published: parsed.data.is_published,
  };
  const sale = deriveSale(parsed.data.status);
  updateData.price_display = sale.priceDisplay;
  if (sale.isForSale === false) updateData.is_for_sale = false;
  if (primary_image_url) updateData.primary_image_url = primary_image_url;

  const { error } = await supabase
    .from("works")
    .update(updateData)
    .eq("id", id)
    .eq("artist_id", artist.id);

  if (error) return { error: error.message };
  revalidatePath("/admin/works");
  revalidatePath(`/admin/works/${id}`);
  redirect("/admin/works");
}

/**
 * Certifica una obra: descarga su imagen primaria, calcula SHA-256, construye
 * el payload canónico, lo firma con la private key del artista y persiste
 * payload + hash + signature en la fila de works.
 */
export async function certifyWork(id: string) {
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // 1. Cargar obra + claves del artista (service_role para leer private_key_encrypted)
  const [{ data: work }, { data: artistRow }] = await Promise.all([
    admin
      .from("works")
      .select(
        "id, slug, title_es, title_en, year, technique, width_cm, height_cm, depth_cm, edition_number, edition_total, primary_image_url",
      )
      .eq("id", id)
      .eq("artist_id", artist.id)
      .maybeSingle(),
    admin
      .from("artists")
      .select("slug, name, public_key, private_key_encrypted")
      .eq("id", artist.id)
      .maybeSingle(),
  ]);

  if (!work) return { error: "Obra no encontrada" };
  if (!artistRow) return { error: "Artista no encontrado" };

  if (
    isPlaceholderKey(artistRow.public_key) ||
    isPlaceholderKey(artistRow.private_key_encrypted)
  ) {
    return {
      error:
        "Primero genera tu par de claves en /admin/settings antes de certificar.",
    };
  }

  if (!work.primary_image_url) {
    return { error: "La obra no tiene imagen principal" };
  }

  try {
    // 2. Hash de la imagen
    const imageSha256 = await hashImageFromUrl(work.primary_image_url);

    // 3. Payload canónico
    const payload = buildPayload({
      artist: {
        slug: artistRow.slug,
        name: artistRow.name,
        publicKeyHex: artistRow.public_key,
      },
      work: {
        id: work.id,
        slug: work.slug,
        title_es: work.title_es,
        title_en: work.title_en,
        year: work.year,
        technique: work.technique,
        width_cm: work.width_cm,
        height_cm: work.height_cm,
        depth_cm: work.depth_cm,
        edition_number: work.edition_number,
        edition_total: work.edition_total,
      },
      imageSha256,
    });

    // 4. Firma
    const { hash, signatureHex } = await signPayload(
      payload,
      artistRow.private_key_encrypted,
    );

    // 5. Persistir
    const { error: updateErr } = await admin
      .from("works")
      .update({
        is_certified: true,
        certificate_payload: payload,
        certificate_hash: hash,
        certificate_signature: signatureHex,
        certified_at: payload.certified_at,
      })
      .eq("id", work.id)
      .eq("artist_id", artist.id);

    if (updateErr) return { error: updateErr.message };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Error desconocido" };
  }

  revalidatePath("/admin/works");
  revalidatePath(`/admin/works/${id}`);
  revalidatePath(`/passport/${artist.slug}/${work.slug}`);
  return { success: true };
}

export async function revokeCertification(id: string) {
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const { error } = await admin
    .from("works")
    .update({
      is_certified: false,
      certificate_payload: null,
      certificate_hash: null,
      certificate_signature: null,
      certified_at: null,
    })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };
  revalidatePath("/admin/works");
  revalidatePath(`/admin/works/${id}`);
  return { success: true };
}

/**
 * Toggle rápido sin entrar al form de edición.
 * Solo afecta los flags is_published / is_for_sale.
 */
export async function togglePublished(id: string) {
  const { db: supabase, artist } = await requireArtist();
  const { data: w } = await supabase
    .from("works")
    .select("is_published")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!w) return { error: "Obra no encontrada" };
  const { error } = await supabase
    .from("works")
    .update({ is_published: !w.is_published })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };
  revalidatePath("/admin/works");
  revalidatePath(`/admin/works/${id}`);
  return { success: true, is_published: !w.is_published };
}

export async function toggleForSale(id: string) {
  const { db: supabase, artist } = await requireArtist();
  const { data: w } = await supabase
    .from("works")
    .select("is_for_sale")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!w) return { error: "Obra no encontrada" };
  const { error } = await supabase
    .from("works")
    .update({ is_for_sale: !w.is_for_sale })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };
  revalidatePath("/admin/works");
  revalidatePath(`/admin/works/${id}`);
  return { success: true, is_for_sale: !w.is_for_sale };
}

export async function deleteWork(id: string) {
  const { db: supabase, artist } = await requireArtist();
  const { error } = await supabase
    .from("works")
    .delete()
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };
  revalidatePath("/admin/works");
  redirect("/admin/works");
}
