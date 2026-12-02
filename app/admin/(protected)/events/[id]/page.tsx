import { notFound } from "next/navigation";
import Link from "next/link";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { EventForm } from "../event-form";
import { updateEvent, deleteEvent } from "../actions";
import { DeleteEventButton } from "./delete-button";

export const metadata = { title: "Editar evento · Admin" };

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const { data: e } = await admin
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!e) notFound();

  const updateThis = updateEvent.bind(null, e.id);
  const deleteThis = deleteEvent.bind(null, e.id);

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{e.title_es}</h1>
          <Link
            href={`/admin/events/${e.id}/reservations`}
            className="text-xs text-neutral-500 hover:underline"
          >
            Ver reservas →
          </Link>
        </div>
        <DeleteEventButton action={deleteThis} />
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <EventForm
          initialValues={{
            title_es: e.title_es,
            title_en: e.title_en,
            slug: e.slug,
            event_type: e.event_type as
              | "workshop"
              | "opening"
              | "talk"
              | "exhibition",
            description_es: e.description_es,
            description_en: e.description_en,
            cover_image_url: e.cover_image_url,
            starts_at: e.starts_at,
            ends_at: e.ends_at,
            duration_minutes: e.duration_minutes,
            venue: e.venue,
            address: e.address,
            city: e.city,
            country: e.country,
            max_capacity: e.max_capacity,
            price_usd: Number(e.price_usd),
            requires_payment: e.requires_payment,
            what_to_bring: e.what_to_bring,
            what_includes: e.what_includes,
            confirmation_email_subject: e.confirmation_email_subject,
            confirmation_email_body: e.confirmation_email_body,
            post_event_email_enabled: e.post_event_email_enabled,
            post_event_email_subject: e.post_event_email_subject,
            post_event_email_body: e.post_event_email_body,
            post_event_coupon_code: e.post_event_coupon_code,
            post_event_coupon_discount: e.post_event_coupon_discount,
            is_published: e.is_published,
          }}
          action={updateThis}
          submitLabel="Guardar cambios"
        />
      </div>
    </div>
  );
}
