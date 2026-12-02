import Link from "next/link";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata = { title: "Eventos · Admin" };

export default async function EventsAdminPage() {
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const { data: events } = await admin
    .from("events")
    .select(
      "id, slug, title_es, event_type, starts_at, max_capacity, current_reservations, is_published",
    )
    .eq("artist_id", artist.id)
    .order("starts_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Eventos</h1>
          <p className="text-sm text-neutral-500">
            Talleres, charlas, aperturas y exhibiciones con sistema de reservas.
          </p>
        </div>
        <Link href="/admin/events/new" className={buttonVariants()}>
          Nuevo evento
        </Link>
      </div>

      {!events || events.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay eventos.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Cuándo</TableHead>
                <TableHead>Reservas</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-32"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.title_es}</TableCell>
                  <TableCell className="text-neutral-500">
                    {e.event_type}
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {new Date(e.starts_at).toLocaleString("es", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {e.current_reservations} / {e.max_capacity}
                  </TableCell>
                  <TableCell>
                    {e.is_published ? (
                      <Badge variant="secondary">Publicado</Badge>
                    ) : (
                      <Badge variant="outline">Borrador</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/events/${e.id}/reservations`}
                      className="mr-2 text-xs text-neutral-700 hover:underline"
                    >
                      Reservas
                    </Link>
                    <Link
                      href={`/admin/events/${e.id}`}
                      className="text-xs text-neutral-700 hover:underline"
                    >
                      Editar
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
