/**
 * Data layer público de experiencias (server only).
 * El algoritmo puro de slots está en ./availability.ts (importable desde client).
 */
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type {
  AvailabilityBlock,
  AvailabilityRule,
  BookingOverlap,
  PublicExperience,
} from "./availability";

export type {
  AvailabilityBlock,
  AvailabilityRule,
  BookingOverlap,
  ExperienceColor,
  PublicExperience,
  Slot,
} from "./availability";

export { computeSlotsForDate } from "./availability";

export const getArtistExperiences = cache(async (artistId: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("experiences")
    .select(
      "id, artist_id, slug, title_es, title_en, description_es, description_en, cover_image_url, duration_minutes, price_usd, max_capacity_per_slot, requires_payment, what_includes, what_to_bring, color, sort_order, min_notice_minutes, max_advance_days",
    )
    .eq("artist_id", artistId)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  return (data ?? []) as unknown as PublicExperience[];
});

export const getExperienceBySlug = cache(
  async (artistId: string, slug: string) => {
    const supabase = await createClient();
    const { data } = await supabase
      .from("experiences")
      .select(
        "id, artist_id, slug, title_es, title_en, description_es, description_en, cover_image_url, duration_minutes, price_usd, max_capacity_per_slot, requires_payment, what_includes, what_to_bring, color, sort_order, min_notice_minutes, max_advance_days",
      )
      .eq("artist_id", artistId)
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    return (data as unknown as PublicExperience) ?? null;
  },
);

export const getAvailabilityContext = cache(
  async (
    artistId: string,
    experienceId: string,
    rangeStart: Date,
    rangeEnd: Date,
  ) => {
    const supabase = await createClient();
    const [rules, blocks, bookings] = await Promise.all([
      supabase
        .from("availability_rules")
        .select("weekday, start_time, end_time, timezone")
        .eq("artist_id", artistId),
      supabase
        .from("availability_blocks")
        .select("starts_at, ends_at")
        .eq("artist_id", artistId)
        .gte("ends_at", rangeStart.toISOString())
        .lte("starts_at", rangeEnd.toISOString()),
      supabase
        .from("bookings")
        .select("starts_at, ends_at, attendees")
        .eq("experience_id", experienceId)
        .eq("status", "confirmed")
        .gte("starts_at", rangeStart.toISOString())
        .lte("starts_at", rangeEnd.toISOString()),
    ]);
    return {
      rules: (rules.data ?? []) as unknown as AvailabilityRule[],
      blocks: (blocks.data ?? []) as unknown as AvailabilityBlock[],
      bookings: (bookings.data ?? []) as unknown as BookingOverlap[],
    };
  },
);
