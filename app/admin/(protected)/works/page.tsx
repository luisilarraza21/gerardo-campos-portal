import Link from "next/link";
import Image from "next/image";
import { requireArtist } from "@/lib/admin/get-artist";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Obras · Admin" };

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" | "destructive" }> = {
  available: { label: "Disponible", variant: "secondary" },
  sold: { label: "Vendida", variant: "default" },
  reserved: { label: "Reservada", variant: "outline" },
  private: { label: "Privada", variant: "outline" },
};

export default async function WorksPage() {
  const { db, artist } = await requireArtist();

  const { data: works } = await db
    .from("works")
    .select(
      "id, slug, title_es, year, technique, primary_image_url, status, is_published, is_certified, collection_id, collections(name_es)",
    )
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Obras</h1>
          <p className="text-sm text-neutral-500">
            {works?.length ?? 0} obra{works?.length === 1 ? "" : "s"} en total.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/works.csv"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            ↓ Export CSV
          </a>
          <Link
            href="/admin/works/import"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            ↑ Import CSV
          </Link>
          <Link href="/admin/works/new" className={buttonVariants()}>
            Nueva obra
          </Link>
        </div>
      </div>

      {!works || works.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay obras. Crea la primera.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((w) => {
            const status = statusLabels[w.status] ?? {
              label: w.status,
              variant: "outline" as const,
            };
            const collectionName = Array.isArray(w.collections)
              ? w.collections[0]?.name_es
              : (w.collections as { name_es: string } | null)?.name_es;
            return (
              <Link
                key={w.id}
                href={`/admin/works/${w.id}`}
                className="group overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:border-neutral-400"
              >
                <div className="relative aspect-square bg-neutral-100">
                  {w.primary_image_url && (
                    <Image
                      src={w.primary_image_url}
                      alt={w.title_es}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute right-2 top-2 flex gap-1">
                    {!w.is_published && (
                      <Badge variant="outline" className="bg-white">
                        Borrador
                      </Badge>
                    )}
                    {w.is_certified && (
                      <Badge variant="default">Certificada</Badge>
                    )}
                  </div>
                </div>
                <div className="space-y-1 p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="truncate font-medium">{w.title_es}</div>
                    <div className="text-xs text-neutral-400">{w.year}</div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <span className="truncate">
                      {collectionName ?? w.technique ?? "—"}
                    </span>
                    <Badge variant={status.variant} className="shrink-0">
                      {status.label}
                    </Badge>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
