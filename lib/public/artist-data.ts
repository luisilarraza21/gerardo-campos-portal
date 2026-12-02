/**
 * Data layer del sitio público. NO usa requireArtist() porque acá no hay sesión.
 * Lee desde el cliente Supabase server con la anon key — RLS solo deja ver:
 *   - artists (todo)
 *   - collections / works donde is_published = true
 *   - exhibitions (todo)
 */
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export const getArtistBySlug = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("artists")
    .select(
      "id, slug, name, bio_es, bio_en, tagline_es, tagline_en, primary_color, signature_image_url, instagram, email",
    )
    .eq("slug", slug)
    .maybeSingle();
  return data;
});

export const getArtistCollections = cache(async (artistId: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("collections")
    .select(
      "id, slug, name_es, name_en, description_es, description_en, cover_image_url, display_order",
    )
    .eq("artist_id", artistId)
    .eq("is_published", true)
    .order("display_order", { ascending: true });
  return data ?? [];
});

export const getCollectionBySlug = cache(
  async (artistId: string, slug: string) => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("collections")
      .select("*")
      .eq("artist_id", artistId)
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    return data;
  },
);

export const getArtistWorks = cache(
  async (
    artistId: string,
    options: { collectionId?: string; limit?: number } = {},
  ) => {
    const supabase = await createClient();
    let q = supabase
      .from("works")
      .select(
        "id, slug, title_es, title_en, year, technique, width_cm, height_cm, primary_image_url, status, is_certified, edition_number, edition_total, collection_id, is_for_sale",
      )
      .eq("artist_id", artistId)
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (options.collectionId) {
      q = q.eq("collection_id", options.collectionId);
    }
    if (options.limit) {
      q = q.limit(options.limit);
    }

    const { data } = await q;
    return data ?? [];
  },
);

export const getWorkBySlug = cache(async (artistId: string, slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("works")
    .select("*, collections(slug, name_es, name_en)")
    .eq("artist_id", artistId)
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data;
});

// Ocultas de Colaboraciones hasta que Gerardo confirme (pedido del 28/11/2026).
// No se borran: quitar el título de esta lista las vuelve a mostrar.
const HIDDEN_COLLABORATIONS = new Set(["Oscar Carvallo", "Todo Miami", "Vitrinarte"]);

export const getArtistExhibitions = cache(async (artistId: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exhibitions")
    .select("*")
    .eq("artist_id", artistId)
    .order("start_date", { ascending: false, nullsFirst: false });
  return (data ?? []).filter(
    (e) => !(e.type === "collaboration" && HIDDEN_COLLABORATIONS.has(e.title)),
  );
});
