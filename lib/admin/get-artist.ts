/**
 * Helper para obtener el artist del usuario autenticado.
 * Cualquier query del admin debe pasar por acá para garantizar artist_id.
 * Si no hay user o no tiene artist linkeado, redirige.
 *
 * `owner_user_id` es un único dueño por artista (lo exige la RLS). Para
 * permitir un EQUIPO (varias personas gestionando el mismo estudio) sin
 * tocar las policies, mantenemos un allowlist de correos co-admin que mapea
 * a un slug de artista. Las MUTACIONES que necesiten saltar RLS para estos
 * co-admins usan el cliente admin devuelto en `db`, siempre gateado por esta
 * función (que valida sesión + pertenencia).
 */
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

export type Artist = Database["public"]["Tables"]["artists"]["Row"];

// Correo (lowercase) -> slug de artista que puede gestionar.
const ADMIN_TEAM: Record<string, string> = {
  "gerardoestudio@gmail.com": "gerardo-campos",
  "luissilvalaguna1@gmail.com": "gerardo-campos",
  "ovavision.ve@gmail.com": "gerardo-campos",
};

export async function requireArtist(): Promise<{
  supabase: Awaited<ReturnType<typeof createClient>>;
  db: ReturnType<typeof createAdminClient>;
  artist: Pick<Artist, "id" | "slug" | "name" | "primary_color">;
  userId: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const cols = "id, slug, name, primary_color";
  // 1) Dueño directo
  let { data: artist } = await supabase
    .from("artists")
    .select(cols)
    .eq("owner_user_id", user.id)
    .maybeSingle();

  // 2) Co-admin por allowlist de correo (la policy artists_select_public
  //    permite leer la fila; las mutaciones van por `db`).
  if (!artist) {
    const slug = ADMIN_TEAM[(user.email ?? "").toLowerCase()];
    if (slug) {
      const r = await supabase.from("artists").select(cols).eq("slug", slug).maybeSingle();
      artist = r.data;
    }
  }

  if (!artist) redirect("/admin?error=no_artist_linked");

  return { supabase, db: createAdminClient(), artist, userId: user.id };
}
