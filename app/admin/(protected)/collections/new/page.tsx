import { CollectionForm } from "../collection-form";
import { createCollection } from "../actions";

export const metadata = { title: "Nueva colección · Admin" };

export default function NewCollectionPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Nueva colección
        </h1>
        <p className="text-sm text-neutral-500">
          Las colecciones agrupan obras por tema o serie.
        </p>
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <CollectionForm action={createCollection} submitLabel="Crear colección" />
      </div>
    </div>
  );
}
