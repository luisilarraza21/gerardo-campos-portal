import { notFound } from "next/navigation";
import Link from "next/link";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReservationStatusActions } from "./status-actions";

export const metadata = { title: "Reservas · Admin" };

const STATUS_LABEL: Record<string, string> = {
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  attended: "Asistió",
  no_show: "No vino",
};

export default async function ReservationsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  const { id } = await params;
  const { status } = await searchParams;
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  const { data: event } = await admin
    .from("events")
    .select("id, title_es, starts_at, max_capacity, current_reservations")
    .eq("id", id)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!event) notFound();

  let q = admin
    .from("reservations")
    .select(
      "id, name, email, phone, attendees_count, status, payment_status, reservation_code, confirmation_email_sent_at, created_at, message",
    )
    .eq("event_id", event.id)
    .order("created_at", { ascending: false });
  if (status && ["confirmed", "cancelled", "attended", "no_show"].includes(status)) {
    q = q.eq("status", status);
  }
  const { data: reservations } = await q;

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/events"
          className="text-sm text-neutral-500 hover:text-neutral-900"
        >
          ← Eventos
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Reservas — {event.title_es}
        </h1>
        <p className="text-sm text-neutral-500">
          {new Date(event.starts_at).toLocaleString("es", {
            dateStyle: "long",
            timeStyle: "short",
          })}{" "}
          · {event.current_reservations} / {event.max_capacity}
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-500">Filtrar:</span>
        {[
          { v: "", l: "Todas" },
          { v: "confirmed", l: "Confirmadas" },
          { v: "attended", l: "Asistieron" },
          { v: "no_show", l: "No vinieron" },
          { v: "cancelled", l: "Canceladas" },
        ].map((f) => (
          <Link
            key={f.v}
            href={`/admin/events/${id}/reservations${f.v ? `?status=${f.v}` : ""}`}
            className={`rounded-full px-3 py-1 ${
              (status ?? "") === f.v
                ? "bg-neutral-900 text-white"
                : "border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            {f.l}
          </Link>
        ))}
        <a
          href={`/api/admin/reservations.csv?event=${id}`}
          className="ml-auto text-neutral-700 underline"
        >
          Exportar CSV
        </a>
      </div>

      {!reservations || reservations.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Sin reservas {status ? `en estado "${STATUS_LABEL[status]}"` : ""}.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Código</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Asistentes</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Pago</TableHead>
                <TableHead className="w-44">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservations.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="font-mono text-xs">
                    {r.reservation_code}
                  </TableCell>
                  <TableCell>{r.name}</TableCell>
                  <TableCell className="text-neutral-500">{r.email}</TableCell>
                  <TableCell className="text-neutral-500">
                    {r.attendees_count}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {STATUS_LABEL[r.status] ?? r.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {r.payment_status}
                  </TableCell>
                  <TableCell>
                    <ReservationStatusActions
                      id={r.id}
                      currentStatus={r.status}
                    />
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
