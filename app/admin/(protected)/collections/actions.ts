"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";
import { slugify } from "@/lib/utils/slug";

const baseSchema = z.object({
  name_es: z.string().min(1, "Nombre en español requerido").max(120),
  name_en: z.string().min(1, "Nombre en inglés requerido").max(120),
  slug: z.string().max(80).optional(),
  description_es: z.string().max(2000).optional().nullable(),
  description_en: z.string().max(2000).optional().nullable(),
  cover_image_url: z.string().url().optional().nullable().or(z.literal("")),
  display_order: z.coerce.number().int().min(0).default(0),
  is_published: z.coerce.boolean().default(true),
});

function parseForm(formData: FormData) {
  return baseSchema.safeParse({
    name_es: formData.get("name_es"),
    name_en: formData.get("name_en"),
    slug: formData.get("slug") || undefined,
    description_es: formData.get("description_es") || null,
    description_en: formData.get("description_en") || null,
    cover_image_url: formData.get("cover_image_url") || null,
    display_order: formData.get("display_order") ?? 0,
    is_published: formData.get("is_published") === "on",
  });
}

export async function createCollection(formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { db, artist } = await requireArtist();
  const slug = parsed.data.slug?.trim() || slugify(parsed.data.name_es);

  const { error } = await db.from("collections").insert({
    artist_id: artist.id,
    slug,
    name_es: parsed.data.name_es,
    name_en: parsed.data.name_en,
    description_es: parsed.data.description_es,
    description_en: parsed.data.description_en,
    cover_image_url: parsed.data.cover_image_url || null,
    display_order: parsed.data.display_order,
    is_published: parsed.data.is_published,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/collections");
  redirect("/admin/collections");
}

export async function updateCollection(id: string, formData: FormData) {
  const parsed = parseForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { db, artist } = await requireArtist();
  const slug = parsed.data.slug?.trim() || slugify(parsed.data.name_es);

  const { error } = await db
    .from("collections")
    .update({
      slug,
      name_es: parsed.data.name_es,
      name_en: parsed.data.name_en,
      description_es: parsed.data.description_es,
      description_en: parsed.data.description_en,
      cover_image_url: parsed.data.cover_image_url || null,
      display_order: parsed.data.display_order,
      is_published: parsed.data.is_published,
    })
    .eq("id", id)
    .eq("artist_id", artist.id); // defensa multi-tenant extra

  if (error) return { error: error.message };

  revalidatePath("/admin/collections");
  revalidatePath(`/admin/collections/${id}`);
  redirect("/admin/collections");
}

/**
 * Usa la imagen principal de una obra como portada de una colección.
 * Se llama desde la ficha de la obra (work-form.tsx), no desde el form
 * de la colección — por eso no hace redirect, solo revalida.
 */
export async function setCollectionCover(
  collectionId: string,
  imageUrl: string,
) {
  if (!collectionId) return { error: "Elige una colección" };
  const { db, artist } = await requireArtist();

  const { error } = await db
    .from("collections")
    .update({ cover_image_url: imageUrl })
    .eq("id", collectionId)
    .eq("artist_id", artist.id);

  if (error) return { error: error.message };

  revalidatePath("/admin/collections");
  revalidatePath(`/es/${artist.slug}`);
  revalidatePath(`/en/${artist.slug}`);
  revalidatePath(`/es/${artist.slug}/colecciones`);
  revalidatePath(`/en/${artist.slug}/colecciones`);
  return { success: true };
}

export async function deleteCollection(id: string) {
  const { db, artist } = await requireArtist();
  const { error } = await db
    .from("collections")
    .delete()
    .eq("id", id)
    .eq("artist_id", artist.id);

  if (error) return { error: error.message };

  revalidatePath("/admin/collections");
  redirect("/admin/collections");
}
