/**
 * Data layer de la tienda: todas las obras publicadas (precio a consulta),
 * menos las vendidas y los objetos privados (status='private' o su colección).
 */
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";
import { PRIVATE_COLLECTION_SLUG } from "@/lib/public/private-collection";

export const getShopWorks = cache(
  async (
    artistId: string,
    opts: { collectionSlug?: string; q?: string } = {},
  ) => {
    const supabase = await createClient();
    let query = supabase
      .from("works")
      .select(
        "id, slug, title_es, title_en, year, technique, price_usd, primary_image_url, status, is_certified, price_display, stock, collection_id, collections(slug, name_es, name_en)",
      )
      .eq("artist_id", artistId)
      .eq("is_published", true)
      .not("status", "in", "(sold,private)")
      .order("created_at", { ascending: false });
    if (opts.q) {
      query = query.or(`title_es.ilike.%${opts.q}%,title_en.ilike.%${opts.q}%`);
    }
    const { data } = await query;
    let rows = (data ?? []).filter((w) => {
      const c = Array.isArray(w.collections)
        ? w.collections[0]
        : (w.collections as { slug: string } | null);
      return c?.slug !== PRIVATE_COLLECTION_SLUG;
    });
    if (opts.collectionSlug) {
      rows = rows.filter((w) => {
        const c = Array.isArray(w.collections)
          ? w.collections[0]
          : (w.collections as { slug: string } | null);
        return c?.slug === opts.collectionSlug;
      });
    }
    return rows;
  },
);

export const getWorkForCheckout = cache(
  async (artistId: string, workId: string) => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("works")
      .select("id, slug, title_es, price_usd, primary_image_url, is_for_sale, status, stock")
      .eq("artist_id", artistId)
      .eq("id", workId)
      .maybeSingle();
    return data;
  },
);
