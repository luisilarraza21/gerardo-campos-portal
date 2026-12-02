/**
 * Lista de mensajes del formulario público de contacto.
 * Filtros por tipo. Tabla con asunto plegable.
 */
import Link from "next/link";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Mensajes · Admin" };

const TYPE_LABEL: Record<string, string> = {
  general: "General",
  collector: "Coleccionista",
  press: "Prensa",
  newsletter: "Newsletter",
};

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  let q = admin
    .from("inquiries")
    .select(
      "id, name, email, type, message, work_id, created_at, works(title_es, slug)",
    )
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false })
    .limit(200);
  if (type && ["general", "collector", "press", "newsletter"].includes(type)) {
    q = q.eq("type", type);
  }

  const { data: rows } = await q;
  type Row = NonNullable<typeof rows>[number];

  const filters = [
    { v: "", l: "Todos" },
    { v: "general", l: "General" },
    { v: "collector", l: "Coleccionista" },
    { v: "press", l: "Prensa" },
    { v: "newsletter", l: "Newsletter" },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Mensajes</h1>
        <p className="text-sm text-neutral-500">
          Consultas que entran por el formulario público de contacto.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-neutral-500">Filtrar:</span>
        {filters.map((f) => (
          <Link
            key={f.v}
            href={`/admin/inquiries${f.v ? `?type=${f.v}` : ""}`}
            className={`rounded-full px-3 py-1 ${
              (type ?? "") === f.v
                ? "bg-neutral-900 text-white"
                : "border border-neutral-300 text-neutral-700 hover:bg-neutral-100"
            }`}
          >
            {f.l}
          </Link>
        ))}
        <a
          href="/api/admin/inquiries.csv"
          className="ml-auto text-neutral-700 underline"
        >
          Exportar CSV
        </a>
      </div>

      {!rows || rows.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Sin mensajes {type ? `de tipo "${TYPE_LABEL[type]}"` : ""}.
        </div>
      ) : (
        <ul className="space-y-3">
          {(rows as Row[]).map((r) => {
            const work = Array.isArray(r.works) ? r.works[0] : r.works;
            return (
              <li
                key={r.id}
                className="rounded-lg border border-neutral-200 bg-white p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{r.name}</span>
                    <a
                      href={`mailto:${r.email}`}
                      className="text-xs text-neutral-500 hover:underline"
                    >
                      {r.email}
                    </a>
                    <Badge variant="outline" className="text-[10px]">
                      {TYPE_LABEL[r.type] ?? r.type}
                    </Badge>
                  </div>
                  <time className="text-[10px] text-neutral-400">
                    {new Date(r.created_at).toLocaleString("es", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </time>
                </div>
                {work && (
                  <div className="mt-1 text-xs text-neutral-500">
                    Sobre la obra:{" "}
                    <Link
                      href={`/admin/works/${r.work_id}`}
                      className="text-neutral-700 underline"
                    >
                      {work.title_es}
                    </Link>
                  </div>
                )}
                {r.message && (
                  <p className="mt-2 whitespace-pre-line text-sm text-neutral-700">
                    {r.message}
                  </p>
                )}
                <div className="mt-3 flex gap-2 text-xs">
                  <a
                    href={`mailto:${r.email}?subject=Re%3A%20Consulta&body=Hola%20${encodeURIComponent(r.name)}%2C%0A%0A`}
                    className="rounded border border-neutral-300 px-2 py-1 hover:bg-neutral-100"
                  >
                    Responder por email
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
