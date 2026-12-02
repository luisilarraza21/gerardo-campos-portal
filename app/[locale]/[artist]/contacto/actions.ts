"use server";

import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { getArtistBySlug } from "@/lib/public/artist-data";

const schema = z.object({
  artist_slug: z.string(),
  name: z.string().min(1).max(160),
  email: z.string().email(),
  type: z.enum(["general", "collector", "press", "newsletter"]),
  message: z.string().max(4000).optional().nullable(),
  work_slug: z.string().optional().nullable(),
});

export async function submitInquiry(formData: FormData) {
  const parsed = schema.safeParse({
    artist_slug: formData.get("artist_slug"),
    name: formData.get("name"),
    email: formData.get("email"),
    type: formData.get("type"),
    message: formData.get("message") || null,
    work_slug: formData.get("work_slug") || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid data" };
  }

  const artist = await getArtistBySlug(parsed.data.artist_slug);
  if (!artist) return { error: "Artist not found" };

  // Admin client porque inquiries.inquiries_insert_public deja insert público,
  // pero usar el server client requeriría sesión. Acá vamos directo sin RLS.
  const admin = createAdminClient();

  let work_id: string | null = null;
  if (parsed.data.work_slug) {
    const { data: work } = await admin
      .from("works")
      .select("id")
      .eq("artist_id", artist.id)
      .eq("slug", parsed.data.work_slug)
      .maybeSingle();
    work_id = work?.id ?? null;
  }

  const { error } = await admin.from("inquiries").insert({
    artist_id: artist.id,
    name: parsed.data.name,
    email: parsed.data.email,
    type: parsed.data.type,
    message: parsed.data.message,
    work_id,
  });

  if (error) return { error: error.message };
  return { success: true };
}
