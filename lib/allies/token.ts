import { randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

export type Ally = Database["public"]["Tables"]["allies"]["Row"];

/** 32 bytes aleatorios -> 43 chars base64url. Imposible de adivinar. */
export function generateAllyToken(): string {
  return randomBytes(32).toString("base64url");
}

const TOKEN_SHAPE = /^[A-Za-z0-9_-]{32,64}$/;

/**
 * Resuelve un aliado ACTIVO a partir del token del link. Devuelve null si el
 * token no tiene forma válida, no existe o fue desactivado — el llamador debe
 * tratar los tres casos igual (404) para no filtrar información.
 */
export async function getActiveAllyByToken(
  token: string,
): Promise<(Ally & { artist: { id: string; slug: string; name: string; email: string } }) | null> {
  if (!TOKEN_SHAPE.test(token)) return null;

  const admin = createAdminClient();
  const { data: ally } = await admin
    .from("allies")
    .select("*")
    .eq("token", token)
    .eq("is_active", true)
    .maybeSingle();
  if (!ally) return null;

  const { data: artist } = await admin
    .from("artists")
    .select("id, slug, name, email")
    .eq("id", ally.artist_id)
    .maybeSingle();
  if (!artist) return null;

  return { ...ally, artist };
}
