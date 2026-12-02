"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().min(1, "Nombre requerido").max(160),
  email: z.string().email().optional().nullable().or(z.literal("")),
  country: z.string().max(80).optional().nullable(),
  is_anonymous: z.coerce.boolean().default(false),
});

function parse(formData: FormData) {
  return schema.safeParse({
    name: formData.get("name"),
    email: formData.get("email") || null,
    country: formData.get("country") || null,
    is_anonymous: formData.get("is_anonymous") === "on",
  });
}

/**
 * Pertenencia "soft": owners no tiene artist_id directo. Antes de
 * modificar/eliminar uno desde el admin, verificamos que ese owner tenga
 * AL MENOS un ownership_record con un work del artist autenticado.
 * Sin esta defensa, un artista podría editar el owner de otro tenant.
 */
async function ensureOwnerBelongsToArtist(
  ownerId: string,
  artistId: string,
): Promise<boolean> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("ownership_records")
    .select("id, works!inner(artist_id)")
    .eq("owner_id", ownerId)
    .eq("works.artist_id", artistId)
    .limit(1);
  return (data?.length ?? 0) > 0;
}

export async function createOwner(formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  await requireArtist(); // garantiza sesión
  const admin = createAdminClient();

  const { error } = await admin.from("owners").insert({
    name: parsed.data.name,
    email: parsed.data.email || null,
    country: parsed.data.country,
    is_anonymous: parsed.data.is_anonymous,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/owners");
  redirect("/admin/owners");
}

export async function updateOwner(id: string, formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const { artist } = await requireArtist();
  if (!(await ensureOwnerBelongsToArtist(id, artist.id))) {
    return { error: "No autorizado" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("owners")
    .update({
      name: parsed.data.name,
      email: parsed.data.email || null,
      country: parsed.data.country,
      is_anonymous: parsed.data.is_anonymous,
    })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/owners");
  redirect("/admin/owners");
}

export async function deleteOwner(id: string) {
  const { artist } = await requireArtist();
  if (!(await ensureOwnerBelongsToArtist(id, artist.id))) {
    return { error: "No autorizado" };
  }

  const admin = createAdminClient();
  // Bloquear si tiene ownership_records activos
  const { data: active } = await admin
    .from("ownership_records")
    .select("id")
    .eq("owner_id", id)
    .is("released_at", null)
    .limit(1);
  if (active && active.length > 0) {
    return {
      error:
        "Este coleccionista tiene obras en su poder. Transfiere o libera esas obras antes de eliminar.",
    };
  }

  const { error } = await admin.from("owners").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/admin/owners");
  redirect("/admin/owners");
}
