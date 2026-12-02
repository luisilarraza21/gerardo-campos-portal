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

export const metadata = { title: "Coleccionistas · Admin" };

export default async function OwnersPage() {
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // owners que tengan AL MENOS un ownership_record con un work de este artist.
  const { data: rows } = await admin
    .from("ownership_records")
    .select(
      "owner_id, released_at, owners(id, name, email, country, is_anonymous), works!inner(artist_id)",
    )
    .eq("works.artist_id", artist.id);

  // Deduplicar por owner + agregar conteos
  const seen = new Map<
    string,
    {
      id: string;
      name: string;
      email: string | null;
      country: string | null;
      is_anonymous: boolean;
      active: number;
      total: number;
    }
  >();
  for (const r of rows ?? []) {
    const o = Array.isArray(r.owners) ? r.owners[0] : r.owners;
    if (!o) continue;
    const e = seen.get(o.id) ?? {
      id: o.id,
      name: o.name,
      email: o.email,
      country: o.country,
      is_anonymous: o.is_anonymous,
      active: 0,
      total: 0,
    };
    e.total += 1;
    if (!r.released_at) e.active += 1;
    seen.set(o.id, e);
  }
  const owners = Array.from(seen.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Coleccionistas
          </h1>
          <p className="text-sm text-neutral-500">
            Personas o instituciones que adquirieron obras tuyas.
          </p>
        </div>
        <Link href="/admin/owners/new" className={buttonVariants()}>
          Nuevo coleccionista
        </Link>
      </div>

      {owners.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay coleccionistas registrados. Se agregan automáticamente
          al transferir una obra, o puedes crearlos manualmente.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>País</TableHead>
                <TableHead>Obras (activas / total)</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {owners.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="font-medium">
                    {o.name}
                    {o.is_anonymous && (
                      <Badge variant="outline" className="ml-2">
                        Anónimo
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {o.email ?? "—"}
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {o.country ?? "—"}
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {o.active} / {o.total}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/owners/${o.id}`}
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
