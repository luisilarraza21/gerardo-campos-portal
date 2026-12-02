import { notFound } from "next/navigation";
import { requireArtist } from "@/lib/admin/get-artist";
import { CollectionForm } from "../collection-form";
import { updateCollection, deleteCollection } from "../actions";
import { DeleteCollectionButton } from "./delete-button";

export const metadata = { title: "Editar colección · Admin" };

export default async function EditCollectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { db, artist } = await requireArtist();

  const { data: collection } = await db
    .from("collections")
    .select("*")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();

  if (!collection) notFound();

  // bind id al server action
  const updateThis = updateCollection.bind(null, collection.id);
  const deleteThis = deleteCollection.bind(null, collection.id);

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {collection.name_es}
          </h1>
          <p className="font-mono text-xs text-neutral-400">{collection.slug}</p>
        </div>
        <DeleteCollectionButton action={deleteThis} />
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <CollectionForm
          initialValues={{
            name_es: collection.name_es,
            name_en: collection.name_en,
            slug: collection.slug,
            description_es: collection.description_es,
            description_en: collection.description_en,
            cover_image_url: collection.cover_image_url,
            display_order: collection.display_order,
            is_published: collection.is_published,
          }}
          action={updateThis}
          submitLabel="Guardar cambios"
        />
      </div>
    </div>
  );
}
