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

export const metadata = { title: "Newsletter · Admin" };

export default async function NewsletterPage() {
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  // eslint-disable-next-line react-hooks/purity -- Server Component, no es componente puro
  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const [allRes, last30Res, subs] = await Promise.all([
    admin
      .from("newsletter_subscribers")
      .select("id", { count: "exact", head: true })
      .eq("artist_id", artist.id)
      .eq("is_active", true),
    admin
      .from("newsletter_subscribers")
      .select("id", { count: "exact", head: true })
      .eq("artist_id", artist.id)
      .gte("subscribed_at", since30d),
    admin
      .from("newsletter_subscribers")
      .select("id, email, name, locale, source, is_active, subscribed_at")
      .eq("artist_id", artist.id)
      .order("subscribed_at", { ascending: false })
      .limit(200),
  ]);

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Newsletter</h1>
          <p className="text-sm text-neutral-500">
            Suscriptores que pidieron recibir novedades.
          </p>
        </div>
        <a
          href="/api/admin/newsletter.csv"
          className="text-xs text-neutral-700 underline"
        >
          Exportar CSV
        </a>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Activos" value={allRes.count ?? 0} />
        <Stat label="Últimos 30 días" value={last30Res.count ?? 0} accent />
        <Stat label="En lista" value={subs.data?.length ?? 0} />
      </section>

      {!subs.data || subs.data.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-300 bg-white p-8 text-center text-sm text-neutral-500">
          Todavía no hay suscriptores. El widget vive en el footer del sitio
          público.
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Origen</TableHead>
                <TableHead>Idioma</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subs.data.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="text-xs text-neutral-500">
                    {new Date(s.subscribed_at).toLocaleDateString("es")}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{s.email}</TableCell>
                  <TableCell>{s.name ?? "—"}</TableCell>
                  <TableCell className="text-xs text-neutral-500">
                    {s.source ?? "—"}
                  </TableCell>
                  <TableCell className="text-xs text-neutral-500">
                    {s.locale ?? "es"}
                  </TableCell>
                  <TableCell>
                    {s.is_active ? (
                      <Badge variant="secondary">Activo</Badge>
                    ) : (
                      <Badge variant="outline">Baja</Badge>
                    )}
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

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div
      className={`rounded-lg border bg-white p-4 ${
        accent ? "border-emerald-200" : "border-neutral-200"
      }`}
    >
      <div className="text-xs text-neutral-500">{label}</div>
      <div
        className={`mt-1 text-3xl font-semibold ${
          accent ? "text-emerald-700" : "text-neutral-900"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
