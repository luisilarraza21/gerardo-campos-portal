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

export const metadata = { title: "Transferencias · Admin" };

export default async function TransfersPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string }>;
}) {
  const { artist } = await requireArtist();
  const admin = createAdminClient();
  const params = await searchParams;

  // Cargar obras
  const { data: works } = await admin
    .from("works")
    .select("id, slug, title_es, year, status, is_certified")
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false });

  // Cargar ownership_records de esas obras
  const workIds = (works ?? []).map((w) => w.id);
  const { data: ownershipRows } = workIds.length
    ? await admin
        .from("ownership_records")
        .select(
          "id, work_id, acquired_at, released_at, owners(id, name, is_anonymous)",
        )
        .in("work_id", workIds)
    : { data: [] };

  type OwnerLite = { id: string; name: string; is_anonymous: boolean };
  type OwnRow = {
    id: string;
    work_id: string;
    acquired_at: string;
    released_at: string | null;
    owners: OwnerLite | OwnerLite[] | null;
  };
  const ownershipByWork = new Map<string, OwnRow[]>();
  for (const r of (ownershipRows ?? []) as OwnRow[]) {
    const arr = ownershipByWork.get(r.work_id) ?? [];
    arr.push(r);
    ownershipByWork.set(r.work_id, arr);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Transferencias</h1>
        <p className="text-sm text-neutral-500">
          Registro de propiedad de cada obra. Cada transferencia se firma con tu
          clave Ed25519.
        </p>
      </header>

      {params.success && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          Transferencia registrada con éxito.
        </div>
      )}

      {!works || works.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay obras. Crea una primero en <Link href="/admin/works" className="underline">Obras</Link>.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Obra</TableHead>
                <TableHead>Año</TableHead>
                <TableHead>Propietario actual</TableHead>
                <TableHead>Historial</TableHead>
                <TableHead className="w-32"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {works.map((w) => {
                const records = ownershipByWork.get(w.id) ?? [];
                const current = records.find((r) => !r.released_at);
                const owner = current
                  ? Array.isArray(current.owners)
                    ? current.owners[0]
                    : current.owners
                  : null;
                return (
                  <TableRow key={w.id}>
                    <TableCell className="font-medium">{w.title_es}</TableCell>
                    <TableCell className="text-neutral-500">{w.year}</TableCell>
                    <TableCell>
                      {owner ? (
                        owner.is_anonymous ? (
                          <span className="text-neutral-500 italic">
                            Colección privada
                          </span>
                        ) : (
                          owner.name
                        )
                      ) : (
                        <Badge variant="outline">En poder del artista</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-neutral-500">
                      {records.length} {records.length === 1 ? "registro" : "registros"}
                    </TableCell>
                    <TableCell>
                      <Link
                        href={`/admin/transfers/${w.id}`}
                        className="text-xs font-medium text-neutral-900 hover:underline"
                      >
                        Transferir →
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
