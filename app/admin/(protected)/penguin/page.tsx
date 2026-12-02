/**
 * Solicitudes del sitio Penguin Endless Love (/pel/): configurador y merch.
 */
import { requireArtist } from "@/lib/admin/get-artist";
import { Badge } from "@/components/ui/badge";
import { setPelRequestStatus } from "./actions";

export const metadata = { title: "Penguin · Admin" };

const STATUS_LABEL: Record<string, string> = {
  new: "Nueva",
  contacted: "Contactada",
  archived: "Archivada",
};

export default async function PenguinAdminPage() {
  const { db, artist } = await requireArtist();

  const { data: rows } = await db
    .from("pel_requests")
    .select("*")
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false })
    .limit(200);

  const newCount = (rows ?? []).filter((r) => r.status === "new").length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Penguin Endless Love
          {newCount > 0 && (
            <span className="ml-2 rounded-full bg-neutral-900 px-2 py-0.5 align-middle text-[10px] font-normal text-white">
              {newCount} nuevas
            </span>
          )}
        </h1>
        <p className="text-sm text-neutral-500">
          Solicitudes de piezas y merch que llegan desde{" "}
          <code className="rounded bg-neutral-100 px-1">/pel/index.html</code>.
        </p>
      </header>

      {!rows || rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay solicitudes.
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => {
            const payload = (r.payload ?? {}) as Record<string, string>;
            return (
              <li key={r.id} className="rounded-lg border border-neutral-200 bg-white p-4">
                <details>
                  <summary className="cursor-pointer space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {r.name} · {r.piece ?? r.collection ?? "Solicitud"}
                      </span>
                      <Badge
                        variant={r.status === "new" ? "default" : "outline"}
                        className="text-[10px]"
                      >
                        {STATUS_LABEL[r.status] ?? r.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-neutral-500">
                      {new Date(r.created_at).toLocaleString("es", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {r.phone && ` · ${r.phone}`}
                    </div>
                  </summary>
                  <dl className="mt-4 space-y-2 text-sm">
                    {Object.entries(payload)
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-xs uppercase tracking-wide text-neutral-500">{k}</dt>
                          <dd className="whitespace-pre-wrap break-words">{v}</dd>
                        </div>
                      ))}
                  </dl>
                </details>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <a
                    href={`mailto:${r.email}`}
                    className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100"
                  >
                    Responder por correo
                  </a>
                  {(["new", "contacted", "archived"] as const)
                    .filter((s) => s !== r.status)
                    .map((s) => (
                      <form key={s} action={setPelRequestStatus.bind(null, r.id, s)}>
                        <button
                          type="submit"
                          className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100"
                        >
                          Marcar {STATUS_LABEL[s].toLowerCase()}
                        </button>
                      </form>
                    ))}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
