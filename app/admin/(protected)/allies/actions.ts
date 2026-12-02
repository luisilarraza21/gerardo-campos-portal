"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";
import { generateAllyToken } from "@/lib/allies/token";
import { DEFAULT_COMMISSION_PCT } from "@/lib/allies/config";

type Result = { error?: string; success?: boolean };

const allySchema = z.object({
  name: z.string().trim().min(1, "El nombre del aliado es requerido").max(120),
  contact: z.string().trim().max(120).optional(),
  notes: z.string().trim().max(600).optional(),
  commission_pct: z.coerce
    .number()
    .min(0, "La comisión no puede ser negativa")
    .max(100, "La comisión no puede pasar de 100%"),
});

function parseAlly(formData: FormData) {
  return allySchema.safeParse({
    name: formData.get("name"),
    contact: formData.get("contact") || undefined,
    notes: formData.get("notes") || undefined,
    commission_pct: formData.get("commission_pct") || DEFAULT_COMMISSION_PCT,
  });
}

export async function createAlly(formData: FormData): Promise<Result> {
  const parsed = parseAlly(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const { db, artist } = await requireArtist();

  const { error } = await db.from("allies").insert({
    artist_id: artist.id,
    name: parsed.data.name,
    contact: parsed.data.contact ?? null,
    notes: parsed.data.notes ?? null,
    commission_pct: parsed.data.commission_pct,
    token: generateAllyToken(),
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/allies");
  return { success: true };
}

export async function updateAlly(id: string, formData: FormData): Promise<Result> {
  const parsed = parseAlly(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const { db, artist } = await requireArtist();

  const { error } = await db
    .from("allies")
    .update({
      name: parsed.data.name,
      contact: parsed.data.contact ?? null,
      notes: parsed.data.notes ?? null,
      commission_pct: parsed.data.commission_pct,
    })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };

  revalidatePath("/admin/allies");
  return { success: true };
}

/** Activa/desactiva el acceso. Desactivado => el link da 404 al instante. */
export async function toggleAllyActive(id: string): Promise<Result> {
  const { db, artist } = await requireArtist();

  const { data: ally } = await db
    .from("allies")
    .select("is_active")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!ally) return { error: "Aliado no encontrado" };

  const { error } = await db
    .from("allies")
    .update({ is_active: !ally.is_active })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };

  revalidatePath("/admin/allies");
  return { success: true };
}

/** Genera un link nuevo; el anterior deja de funcionar de inmediato. */
export async function regenerateAllyLink(id: string): Promise<Result> {
  const { db, artist } = await requireArtist();

  const { error } = await db
    .from("allies")
    .update({ token: generateAllyToken() })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };

  revalidatePath("/admin/allies");
  return { success: true };
}

const STATUSES = ["pending", "sent", "cancelled"] as const;

export async function setAllyRequestStatus(
  id: string,
  status: (typeof STATUSES)[number],
): Promise<Result> {
  if (!STATUSES.includes(status)) return { error: "Estado inválido" };
  const { db, artist } = await requireArtist();

  const { error } = await db
    .from("ally_requests")
    .update({ status })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };

  revalidatePath("/admin/allies");
  return { success: true };
}
