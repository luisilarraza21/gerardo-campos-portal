"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils/slug";

const EVENT_TYPES = ["workshop", "opening", "talk", "exhibition"] as const;

const schema = z.object({
  title_es: z.string().min(1).max(160),
  title_en: z.string().max(160).optional().nullable(),
  slug: z.string().max(80).optional(),
  event_type: z.enum(EVENT_TYPES).default("workshop"),
  description_es: z.string().max(4000).optional().nullable(),
  description_en: z.string().max(4000).optional().nullable(),
  cover_image_url: z.string().url().optional().nullable().or(z.literal("")),
  starts_at: z.string().min(1),
  ends_at: z.string().optional().nullable().or(z.literal("")),
  duration_minutes: z.coerce.number().int().min(0).optional().nullable(),
  venue: z.string().max(160).optional().nullable(),
  address: z.string().max(300).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  country: z.string().max(80).optional().nullable(),
  max_capacity: z.coerce.number().int().min(1),
  price_usd: z.coerce.number().min(0).default(0),
  requires_payment: z.coerce.boolean().default(false),
  what_to_bring: z.string().max(2000).optional().nullable(),
  what_includes: z.string().max(2000).optional().nullable(),
  confirmation_email_subject: z.string().max(200).optional().nullable(),
  confirmation_email_body: z.string().max(4000).optional().nullable(),
  post_event_email_enabled: z.coerce.boolean().default(true),
  post_event_email_subject: z.string().max(200).optional().nullable(),
  post_event_email_body: z.string().max(4000).optional().nullable(),
  post_event_coupon_code: z.string().max(40).optional().nullable(),
  post_event_coupon_discount: z.string().max(40).optional().nullable(),
  is_published: z.coerce.boolean().default(false),
});

function parse(formData: FormData) {
  const obj: Record<string, unknown> = {};
  for (const [k, v] of formData.entries()) {
    obj[k] = v;
  }
  // booleans desde checkbox
  for (const k of ["requires_payment", "post_event_email_enabled", "is_published"]) {
    obj[k] = formData.get(k) === "on";
  }
  return schema.safeParse(obj);
}

export async function createEvent(formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const slug = parsed.data.slug?.trim() || slugify(parsed.data.title_es);

  const { error } = await admin.from("events").insert({
    artist_id: artist.id,
    slug,
    title_es: parsed.data.title_es,
    title_en: parsed.data.title_en,
    event_type: parsed.data.event_type,
    description_es: parsed.data.description_es,
    description_en: parsed.data.description_en,
    cover_image_url: parsed.data.cover_image_url || null,
    starts_at: parsed.data.starts_at,
    ends_at: parsed.data.ends_at || null,
    duration_minutes: parsed.data.duration_minutes ?? null,
    venue: parsed.data.venue,
    address: parsed.data.address,
    city: parsed.data.city,
    country: parsed.data.country,
    max_capacity: parsed.data.max_capacity,
    price_usd: parsed.data.price_usd,
    requires_payment: parsed.data.requires_payment,
    what_to_bring: parsed.data.what_to_bring,
    what_includes: parsed.data.what_includes,
    confirmation_email_subject: parsed.data.confirmation_email_subject,
    confirmation_email_body: parsed.data.confirmation_email_body,
    post_event_email_enabled: parsed.data.post_event_email_enabled,
    post_event_email_subject: parsed.data.post_event_email_subject,
    post_event_email_body: parsed.data.post_event_email_body,
    post_event_coupon_code: parsed.data.post_event_coupon_code,
    post_event_coupon_discount: parsed.data.post_event_coupon_discount,
    is_published: parsed.data.is_published,
  });
  if (error) return { error: error.message };

  revalidatePath("/admin/events");
  redirect("/admin/events");
}

export async function updateEvent(id: string, formData: FormData) {
  const parsed = parse(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const slug = parsed.data.slug?.trim() || slugify(parsed.data.title_es);

  const { error } = await admin
    .from("events")
    .update({
      slug,
      title_es: parsed.data.title_es,
      title_en: parsed.data.title_en,
      event_type: parsed.data.event_type,
      description_es: parsed.data.description_es,
      description_en: parsed.data.description_en,
      cover_image_url: parsed.data.cover_image_url || null,
      starts_at: parsed.data.starts_at,
      ends_at: parsed.data.ends_at || null,
      duration_minutes: parsed.data.duration_minutes ?? null,
      venue: parsed.data.venue,
      address: parsed.data.address,
      city: parsed.data.city,
      country: parsed.data.country,
      max_capacity: parsed.data.max_capacity,
      price_usd: parsed.data.price_usd,
      requires_payment: parsed.data.requires_payment,
      what_to_bring: parsed.data.what_to_bring,
      what_includes: parsed.data.what_includes,
      confirmation_email_subject: parsed.data.confirmation_email_subject,
      confirmation_email_body: parsed.data.confirmation_email_body,
      post_event_email_enabled: parsed.data.post_event_email_enabled,
      post_event_email_subject: parsed.data.post_event_email_subject,
      post_event_email_body: parsed.data.post_event_email_body,
      post_event_coupon_code: parsed.data.post_event_coupon_code,
      post_event_coupon_discount: parsed.data.post_event_coupon_discount,
      is_published: parsed.data.is_published,
    })
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };

  revalidatePath("/admin/events");
  revalidatePath(`/admin/events/${id}`);
  redirect("/admin/events");
}

export async function deleteEvent(id: string) {
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const { error } = await admin
    .from("events")
    .delete()
    .eq("id", id)
    .eq("artist_id", artist.id);
  if (error) return { error: error.message };
  revalidatePath("/admin/events");
  redirect("/admin/events");
}

export async function setReservationStatus(
  id: string,
  status: "confirmed" | "cancelled" | "attended" | "no_show",
) {
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // Validar pertenencia: la reserva tiene que ser de un evento del artist
  const { data: link } = await admin
    .from("reservations")
    .select("id, events!inner(artist_id)")
    .eq("id", id)
    .eq("events.artist_id", artist.id)
    .maybeSingle();
  if (!link) return { error: "No autorizado" };

  const { error } = await admin
    .from("reservations")
    .update({ status })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/admin/events");
  return { success: true };
}
