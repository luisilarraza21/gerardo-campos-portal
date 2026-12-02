import Link from "next/link";
import { notFound } from "next/navigation";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { TransferForm } from "../transfer-form";

export const metadata = { title: "Transferir obra · Admin" };

export default async function TransferPage({
  params,
}: {
  params: Promise<{ workId: string }>;
}) {
  const { workId } = await params;
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  const { data: work } = await admin
    .from("works")
    .select("id, slug, title_es, year")
    .eq("id", workId)
    .eq("artist_id", artist.id)
    .maybeSingle();
  if (!work) notFound();

  // Lista de owners que YA tuvieron alguna obra de este artist
  const { data: ownersRaw } = await admin
    .from("ownership_records")
    .select("owners(id, name, email), works!inner(artist_id)")
    .eq("works.artist_id", artist.id);

  const seen = new Map<string, { id: string; name: string; email: string | null }>();
  for (const r of ownersRaw ?? []) {
    const o = Array.isArray(r.owners) ? r.owners[0] : r.owners;
    if (o && !seen.has(o.id)) seen.set(o.id, o);
  }
  const owners = Array.from(seen.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  // Historial actual de esta obra
  const { data: history } = await admin
    .from("ownership_records")
    .select(
      "id, acquired_at, released_at, acquired_from, acquired_via, owners(name, is_anonymous), notes",
    )
    .eq("work_id", work.id)
    .order("acquired_at", { ascending: false });

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/admin/transfers"
          className="text-sm text-neutral-500 hover:text-neutral-900"
        >
          ← Transferencias
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Transferir propiedad
        </h1>
      </header>

      <section className="rounded-lg border border-neutral-200 bg-white p-6">
        <TransferForm
          workId={work.id}
          workTitle={`${work.title_es} (${work.year})`}
          owners={owners}
        />
      </section>

      {history && history.length > 0 && (
        <section className="rounded-lg border border-neutral-200 bg-white p-6">
          <h2 className="mb-3 text-sm uppercase tracking-wider text-neutral-500">
            Historial
          </h2>
          <ol className="space-y-3 text-sm">
            {history.map((h) => {
              const o = Array.isArray(h.owners) ? h.owners[0] : h.owners;
              const name = o?.is_anonymous ? "Colección privada" : o?.name ?? "—";
              return (
                <li
                  key={h.id}
                  className="border-l-2 border-neutral-200 pl-3 text-neutral-600"
                >
                  <div>
                    <strong className="text-neutral-900">{name}</strong>
                    {!h.released_at && (
                      <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] uppercase tracking-wider text-emerald-900">
                        Actual
                      </span>
                    )}
                  </div>
                  <div className="text-xs">
                    {new Date(h.acquired_at).toLocaleDateString("es")} –{" "}
                    {h.released_at
                      ? new Date(h.released_at).toLocaleDateString("es")
                      : "presente"}
                    {" · "}
                    {labelFrom(h.acquired_from)} / {labelVia(h.acquired_via)}
                  </div>
                  {h.notes && (
                    <div className="mt-1 text-xs italic text-neutral-500">
                      {h.notes}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      )}
    </div>
  );
}

function labelFrom(v: string | null): string {
  return { artist: "El artista", collector: "Coleccionista", gallery: "Galería" }[
    v ?? ""
  ] ?? "—";
}
function labelVia(v: string | null): string {
  return {
    direct_sale: "Venta directa",
    auction: "Subasta",
    gift: "Regalo",
  }[v ?? ""] ?? "—";
}
