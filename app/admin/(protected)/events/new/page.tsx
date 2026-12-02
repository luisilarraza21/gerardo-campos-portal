import { EventForm } from "../event-form";
import { createEvent } from "../actions";

export const metadata = { title: "Nuevo evento · Admin" };

export default function NewEventPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Nuevo evento</h1>
      </header>
      <div className="rounded-lg border border-neutral-200 bg-white p-6">
        <EventForm action={createEvent} submitLabel="Crear evento" />
      </div>
    </div>
  );
}
