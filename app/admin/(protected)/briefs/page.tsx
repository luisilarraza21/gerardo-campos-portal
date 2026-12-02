/**
 * Briefs estratégicos recibidos por el formulario no listado /brief.
 * Lista con las respuestas plegables y estado (nuevo / revisado / archivado).
 */
import { requireArtist } from "@/lib/admin/get-artist";
import { Badge } from "@/components/ui/badge";
import { BRIEF_QUESTIONS } from "@/lib/brief/questions";
import { setBriefStatus } from "./actions";

export const metadata = { title: "Briefs · Admin" };

const STATUS_LABEL: Record<string, string> = {
  new: "Nuevo",
  reviewed: "Revisado",
  archived: "Archivado",
};

export default async function BriefsPage() {
  const { db, artist } = await requireArtist();

  const { data: briefs } = await db
    .from("briefs")
    .select("*")
    .eq("artist_id", artist.id)
    .order("created_at", { ascending: false })
    .limit(200);

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "https://gerardo-campos-estudio.vercel.app";
  const newCount = (briefs ?? []).filter((b) => b.status === "new").length;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Briefs estratégicos
          {newCount > 0 && (
            <span className="ml-2 rounded-full bg-neutral-900 px-2 py-0.5 align-middle text-[10px] font-normal text-white">
              {newCount} nuevos
            </span>
          )}
        </h1>
        <p className="text-sm text-neutral-500">
          Respuestas del formulario no listado{" "}
          <code className="rounded bg-neutral-100 px-1">{appUrl}/brief</code>.
          No aparece en el menú del sitio; solo entra quien tenga el link.
        </p>
      </header>

      {!briefs || briefs.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay briefs. Aparecerán aquí en cuanto alguien envíe el formulario.
        </div>
      ) : (
        <ul className="space-y-3">
          {briefs.map((b) => {
            const answers = (b.answers ?? {}) as Record<string, string | string[]>;
            const meta = [answers.inversion, answers.etapa].filter(Boolean).join(" · ");
            return (
              <li key={b.id} className="rounded-lg border border-neutral-200 bg-white p-4">
                <details>
                  <summary className="cursor-pointer space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {b.name} · {b.brand}
                      </span>
                      <Badge
                        variant={b.status === "new" ? "default" : "outline"}
                        className="text-[10px]"
                      >
                        {STATUS_LABEL[b.status] ?? b.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-neutral-500">
                      {new Date(b.created_at).toLocaleString("es", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                      {meta && ` · ${meta}`}
                    </div>
                  </summary>

                  <dl className="mt-4 space-y-3 text-sm">
                    {BRIEF_QUESTIONS.map((q) => {
                      const v = answers[q.id];
                      const text = Array.isArray(v) ? v.join(", ") : v;
                      if (!text) return null;
                      return (
                        <div key={q.id}>
                          <dt className="text-xs uppercase tracking-wide text-neutral-500">
                            {q.label}
                          </dt>
                          <dd className="whitespace-pre-wrap break-words">{text}</dd>
                        </div>
                      );
                    })}
                  </dl>
                </details>

                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <a
                    href={`mailto:${b.email}`}
                    className="rounded-md border border-neutral-300 px-3 py-1.5 hover:bg-neutral-100"
                  >
                    Responder por correo
                  </a>
                  {(["new", "reviewed", "archived"] as const)
                    .filter((s) => s !== b.status)
                    .map((s) => (
                      <form key={s} action={setBriefStatus.bind(null, b.id, s)}>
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
