import { notFound } from "next/navigation";
import { requireArtist } from "@/lib/admin/get-artist";
import { ExhibitionForm } from "../exhibition-form";
import { updateExhibition, deleteExhibition } from "../actions";
import { DeleteExhibitionButton } from "./delete-button";

export const metadata = { title: "Editar exhibición · Admin" };

export default async function EditExhibitionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { db, artist } = await requireArtist();

  const { data: e } = await db
    .from("exhibitions")
    .select("*")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();

  if (!e) notFound();

  const updateThis = updateExhibition.bind(null, e.id);
  const deleteThis = deleteExhibition.bind(null, e.id);

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{e.title}</h1>
        <DeleteExhibitionButton action={deleteThis} />
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <ExhibitionForm
          initialValues={{
            title: e.title,
            venue: e.venue,
            city: e.city,
            country: e.country,
            start_date: e.start_date,
            end_date: e.end_date,
            description_es: e.description_es,
            description_en: e.description_en,
            image_url: e.image_url,
            type: e.type as "exhibition" | "press" | "collaboration",
            external_url: e.external_url,
            display_order: e.display_order,
          }}
          action={updateThis}
          submitLabel="Guardar cambios"
        />
      </div>
    </div>
  );
}
