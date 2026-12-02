"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";

const statusSchema = z.enum(["new", "reviewed", "archived"]);

export async function setBriefStatus(id: string, status: string) {
  const parsed = statusSchema.safeParse(status);
  if (!parsed.success || !z.uuid().safeParse(id).success) return;

  const { db, artist } = await requireArtist();
  await db
    .from("briefs")
    .update({ status: parsed.data })
    .eq("id", id)
    .eq("artist_id", artist.id);

  revalidatePath("/admin/briefs");
}
