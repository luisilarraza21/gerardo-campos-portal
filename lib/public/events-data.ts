/**
 * Data layer público de eventos. RLS deja ver solo is_published=true.
 */
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

export const getArtistEvents = cache(
  async (artistId: string, opts: { type?: string; q?: string } = {}) => {
    const supabase = await createClient();
    let query = supabase
      .from("events")
      .select(
        "id, slug, title_es, title_en, description_es, description_en, cover_image_url, event_type, starts_at, ends_at, duration_minutes, venue, city, country, max_capacity, current_reservations, price_usd, requires_payment",
      )
      .eq("artist_id", artistId)
      .eq("is_published", true)
      .order("starts_at", { ascending: true });
    if (
      opts.type &&
      ["workshop", "opening", "talk", "exhibition"].includes(opts.type)
    ) {
      query = query.eq("event_type", opts.type);
    }
    if (opts.q) {
      query = query.or(
        `title_es.ilike.%${opts.q}%,title_en.ilike.%${opts.q}%,venue.ilike.%${opts.q}%,city.ilike.%${opts.q}%`,
      );
    }
    const { data } = await query;
    return data ?? [];
  },
);

export const getEventBySlug = cache(
  async (artistId: string, slug: string) => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("events")
      .select("*")
      .eq("artist_id", artistId)
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    return data;
  },
);
