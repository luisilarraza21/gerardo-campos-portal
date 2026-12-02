import { notFound } from "next/navigation";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { OwnerForm } from "../owner-form";
import { updateOwner, deleteOwner } from "../actions";
import { DeleteOwnerButton } from "./delete-button";

export const metadata = { title: "Editar coleccionista · Admin" };

export default async function EditOwnerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // Validar pertenencia: el owner tiene que tener un ownership_record
  // con un work de este artist.
  const { data: link } = await admin
    .from("ownership_records")
    .select("owner_id, works!inner(artist_id)")
    .eq("owner_id", id)
    .eq("works.artist_id", artist.id)
    .limit(1);
  if (!link || link.length === 0) notFound();

  const { data: owner } = await admin
    .from("owners")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!owner) notFound();

  const updateThis = updateOwner.bind(null, owner.id);
  const deleteThis = deleteOwner.bind(null, owner.id);

  return (
    <div className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{owner.name}</h1>
        <DeleteOwnerButton action={deleteThis} />
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <OwnerForm
          initialValues={{
            name: owner.name,
            email: owner.email,
            country: owner.country,
            is_anonymous: owner.is_anonymous,
          }}
          action={updateThis}
          submitLabel="Guardar cambios"
        />
      </div>
    </div>
  );
}
