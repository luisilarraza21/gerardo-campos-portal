import { ExhibitionForm } from "../exhibition-form";
import { createExhibition } from "../actions";

export const metadata = { title: "Nueva exhibición · Admin" };

export default function NewExhibitionPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Nueva exhibición
        </h1>
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <ExhibitionForm action={createExhibition} submitLabel="Crear" />
      </div>
    </div>
  );
}
