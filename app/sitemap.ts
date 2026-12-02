/**
 * Sitemap dinámico — itera artistas + sus colecciones + sus obras publicadas.
 */
import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/admin";

const LOCALES = ["es", "en"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const supabase = createAdminClient();

  const { data: artists } = await supabase
    .from("artists")
    .select("slug");
  const { data: collections } = await supabase
    .from("collections")
    .select("slug, artist_id, artists!inner(slug)")
    .eq("is_published", true);
  const { data: works } = await supabase
    .from("works")
    .select("slug, updated_at, artist_id, artists!inner(slug)")
    .eq("is_published", true);

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const artist of artists ?? []) {
      entries.push({
        url: `${baseUrl}/${locale}/${artist.slug}`,
        changeFrequency: "monthly",
        priority: 0.9,
      });
      entries.push({
        url: `${baseUrl}/${locale}/${artist.slug}/colecciones`,
        changeFrequency: "weekly",
        priority: 0.7,
      });
      entries.push({
        url: `${baseUrl}/${locale}/${artist.slug}/sobre`,
        changeFrequency: "monthly",
        priority: 0.5,
      });
      entries.push({
        url: `${baseUrl}/${locale}/${artist.slug}/contacto`,
        changeFrequency: "yearly",
        priority: 0.4,
      });
    }

    for (const c of collections ?? []) {
      const artistSlug = Array.isArray(c.artists)
        ? c.artists[0]?.slug
        : (c.artists as { slug: string } | null)?.slug;
      if (!artistSlug) continue;
      entries.push({
        url: `${baseUrl}/${locale}/${artistSlug}/colecciones/${c.slug}`,
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }

    for (const w of works ?? []) {
      const artistSlug = Array.isArray(w.artists)
        ? w.artists[0]?.slug
        : (w.artists as { slug: string } | null)?.slug;
      if (!artistSlug) continue;
      entries.push({
        url: `${baseUrl}/${locale}/${artistSlug}/obra/${w.slug}`,
        lastModified: w.updated_at ? new Date(w.updated_at) : undefined,
        changeFrequency: "monthly",
        priority: 0.8,
      });
    }
  }

  return entries;
}
