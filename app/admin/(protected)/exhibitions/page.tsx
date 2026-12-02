import Link from "next/link";
import { requireArtist } from "@/lib/admin/get-artist";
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

export const metadata = { title: "Exhibiciones · Admin" };

const typeLabels: Record<string, string> = {
  exhibition: "Exhibición",
  press: "Prensa",
  collaboration: "Colaboración",
};

export default async function ExhibitionsPage() {
  const { db, artist } = await requireArtist();
  const { data: exhibitions } = await db
    .from("exhibitions")
    .select("id, title, venue, city, country, start_date, type, display_order")
    .eq("artist_id", artist.id)
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Exhibiciones
          </h1>
          <p className="text-sm text-neutral-500">
            Exhibiciones, prensa y colaboraciones.
          </p>
        </div>
        <Link href="/admin/exhibitions/new" className={buttonVariants()}>
          Nueva exhibición
        </Link>
      </div>

      {!exhibitions || exhibitions.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay registros.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Lugar</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exhibitions.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="text-neutral-400">
                    {e.display_order}
                  </TableCell>
                  <TableCell className="font-medium">{e.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {typeLabels[e.type] ?? e.type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {[e.venue, e.city, e.country].filter(Boolean).join(" · ")}
                  </TableCell>
                  <TableCell className="text-neutral-500">
                    {e.start_date ?? "—"}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/exhibitions/${e.id}`}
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
