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

export const metadata = { title: "Colecciones · Admin" };

export default async function CollectionsPage() {
  const { db, artist } = await requireArtist();

  const { data: collections } = await db
    .from("collections")
    .select("id, slug, name_es, name_en, display_order, is_published")
    .eq("artist_id", artist.id)
    .order("display_order", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Colecciones</h1>
          <p className="text-sm text-neutral-500">
            Agrupaciones temáticas de tus obras.
          </p>
        </div>
        <Link href="/admin/collections/new" className={buttonVariants()}>
          Nueva colección
        </Link>
      </div>

      {!collections || collections.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay colecciones. Crea la primera.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">#</TableHead>
                <TableHead>Nombre (ES)</TableHead>
                <TableHead>Nombre (EN)</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {collections.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="text-neutral-400">
                    {c.display_order}
                  </TableCell>
                  <TableCell className="font-medium">{c.name_es}</TableCell>
                  <TableCell className="text-neutral-500">
                    {c.name_en}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-neutral-500">
                    {c.slug}
                  </TableCell>
                  <TableCell>
                    {c.is_published ? (
                      <Badge variant="secondary">Publicada</Badge>
                    ) : (
                      <Badge variant="outline">Borrador</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/admin/collections/${c.id}`}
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
