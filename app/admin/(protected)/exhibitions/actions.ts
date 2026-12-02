"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";

const schema = z.object({
  title: z.string().min(1, "Título requerido").max(160),
  venue: z.string().max(160).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  country: z.string().max(80).optional().nullable(),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  description_es: z.string().max(2000).optional().nullable(),
  description_en: z.string().max(2000).optional().nullable(),
  image_url: z.string().url().optional().nullable().or(z.literal("")),
  type: z.enum(["exhibition", "press", "collaboration"]).default("exhibition"),
  external_url: z.string().url().optional().nullable().or(z.literal("")),
  display_order: z.coerce.number().int().min(0).default(0),
});

function parse(formData: FormData) {
  return schema.safeParse({
    title: formData.get("title"),
    venue: formData.get("venue") || null,
    city: formData.get("city") || null,
    country: formData.get("country") || null,
    start_date: formData.get("start_date") || null,
    end_date: formData.get("end_date") || null,
    description_es: formData.get("description_es") || null,
    description_en: formData.get("description_en") || null,
    image_url: formData.get("image_url") || null,
    type: formData.get("type") || "exhibition",
    external_url: formData.get("external_url") || null,
    display_order: formData.get("display_order") ?? 0,
  });
}

export async function createExhibition(formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { db: supabase, artist } = await requireArtist();
  const { error } = await supabase.from("exhibitions").insert({
    artist_id: artist.id,
    title: parsed.data.title,
    venue: parsed.data.venue,
    city: parsed.data.city,
    country: parsed.data.country,
    start_date: parsed.data.start_date || null,
    end_date: parsed.data.end_date || null,
    description_es: parsed.data.description_es,
    description_en: parsed.data.description_en,
    image_url: parsed.data.image_url || null,
    type: parsed.data.type,
    external_url: parsed.data.external_url || null,
    display_order: parsed.data.display_order,
  });

  if (error) return { error: error.message };
  revalidatePath("/admin/exhibitions");
  redirect("/admin/exhibitions");
}

export async function updateExhibition(id: string, formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { db: supabase, artist } = await requireArtist();
  const { error } = await supabase
    .from("exhibitions")
    .update({
      title: parsed.data.title,
      venue: parsed.data.venue,
      city: parsed.data.city,
      country: parsed.data.country,
      start_date: parsed.data.start_date || null,
      end_date: parsed.data.end_date || null,
      description_es: parsed.data.description_es,
      description_en: parsed.data.description_en,
      image_url: parsed.data.image_url || null,
      type: parsed.data.type,
      external_url: parsed.data.external_url || null,
      display_order: parsed.data.display_order,
    })
    .eq("id", id)
    .eq("artist_id", artist.id);

  if (error) return { error: error.message };
  revalidatePath("/admin/exhibitions");
  revalidatePath(`/admin/exhibitions/${id}`);
  redirect("/admin/exhibitions");
}

export async function deleteExhibition(id: string) {
  const { db: supabase, artist } = await requireArtist();
  const { error } = await supabase
    .from("exhibitions")
    .delete()
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };
  revalidatePath("/admin/exhibitions");
  redirect("/admin/exhibitions");
}
