import { OwnerForm } from "../owner-form";
import { createOwner } from "../actions";

export const metadata = { title: "Nuevo coleccionista · Admin" };

export default function NewOwnerPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Nuevo coleccionista
        </h1>
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <OwnerForm action={createOwner} submitLabel="Crear coleccionista" />
      </div>
    </div>
  );
}
