import { requireArtist } from "@/lib/admin/get-artist";
import { WorkForm } from "../work-form";
import { createWork } from "../actions";

export const metadata = { title: "Nueva obra · Admin" };

export default async function NewWorkPage() {
  const { db, artist } = await requireArtist();
  const { data: collections } = await db
    .from("collections")
    .select("id, name_es")
    .eq("artist_id", artist.id)
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Nueva obra</h1>
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <WorkForm
          collections={collections ?? []}
          action={createWork}
          submitLabel="Crear obra"
        />
      </div>
    </div>
  );
}
