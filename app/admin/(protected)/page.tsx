/**
 * Dashboard del admin — métricas, próximos eventos, reservas, pedidos,
 * inquiries y obras pendientes de certificar. Quick actions.
 */
import Link from "next/link";
import Image from "next/image";
import { requireArtist } from "@/lib/admin/get-artist";
import { getDashboardData } from "@/lib/admin/dashboard-data";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Inicio · Admin" };

export default async function AdminHome() {
  const { artist } = await requireArtist();
  const d = await getDashboardData(artist.id);

  return (
    <div className="space-y-8">
      {/* Saludo + quick actions */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Hola, {artist.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-neutral-500">
            Vista general de tu actividad reciente.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/works/new"
            className={buttonVariants({ size: "sm" })}
          >
            + Nueva obra
          </Link>
          <Link
            href="/admin/events/new"
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            + Nuevo evento
          </Link>
          <Link
            href="/admin/calendar"
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            Calendario
          </Link>
        </div>
      </header>

      {/* Métricas */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <Stat label="Obras" value={d.counts.works} />
        <Stat label="Publicadas" value={d.counts.published} accent />
        <Stat label="Certificadas" value={d.counts.certified} />
        <Stat label="En tienda" value={d.counts.forSale} />
        <Stat label="Colecciones" value={d.counts.collections} />
        <Stat label="Eventos" value={d.counts.events} />
        <Stat
          label="Mensajes (7d)"
          value={d.counts.inquiriesLast7d}
          accent={d.counts.inquiriesLast7d > 0}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Próximos eventos */}
        <Card title="Próximos eventos" href="/admin/events" linkLabel="Todos">
          {d.upcomingEvents.length === 0 ? (
            <Empty text="No tienes eventos próximos." />
          ) : (
            <ul className="divide-y divide-neutral-100">
              {d.upcomingEvents.map((e) => {
                const left = e.max_capacity - e.current_reservations;
                const pctFull = (e.current_reservations / e.max_capacity) * 100;
                return (
                  <li key={e.id} className="flex items-start gap-3 py-2.5">
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/admin/events/${e.id}`}
                        className="font-medium hover:underline"
                      >
                        {e.title_es}
                      </Link>
                      <div className="text-xs text-neutral-500">
                        {new Date(e.starts_at).toLocaleString("es", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                        {e.venue && ` · ${e.venue}`}
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-neutral-100">
                          <div
                            className="h-full bg-emerald-500"
                            style={{ width: `${Math.min(100, pctFull)}%` }}
                          />
                        </div>
                        <span className="text-xs text-neutral-500">
                          {e.current_reservations}/{e.max_capacity}
                          {left <= 3 && left > 0 && " · ¡Pocos cupos!"}
                          {left <= 0 && " · Lleno"}
                        </span>
                      </div>
                    </div>
                    <Link
                      href={`/admin/events/${e.id}/reservations`}
                      className="shrink-0 text-xs text-neutral-700 hover:underline"
                    >
                      Reservas →
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {/* Reservas recientes */}
        <Card title="Reservas recientes" href="/admin/events" linkLabel="Todas">
          {d.recentReservations.length === 0 ? (
            <Empty text="Sin reservas todavía." />
          ) : (
            <ul className="divide-y divide-neutral-100">
              {d.recentReservations.map((r) => (
                <li key={r.id} className="flex items-start justify-between gap-3 py-2.5">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium truncate">{r.name}</span>
                      <code className="rounded bg-neutral-100 px-1 py-0.5 font-mono text-[10px]">
                        {r.reservation_code}
                      </code>
                    </div>
                    <div className="truncate text-xs text-neutral-500">
                      {r.event_title} · {r.attendees_count} pers · {r.email}
                    </div>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {r.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Pedidos pendientes */}
        <Card title="Pedidos pendientes" href="/admin/orders" linkLabel="Todos">
          {d.pendingOrders.length === 0 ? (
            <Empty text="Sin pedidos pendientes." />
          ) : (
            <ul className="divide-y divide-neutral-100">
              {d.pendingOrders.map((o) => (
                <li
                  key={o.id}
                  className="flex items-start justify-between gap-3 py-2.5"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{o.buyer_name}</div>
                    <div className="truncate text-xs text-neutral-500">
                      {o.buyer_email}
                    </div>
                  </div>
                  <div className="shrink-0 text-sm font-medium">
                    USD {o.amount_usd}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Mensajes recientes */}
        <Card title="Mensajes recientes" href="/admin/inquiries" linkLabel="Todos">
          {d.recentInquiries.length === 0 ? (
            <Empty text="Sin mensajes nuevos." />
          ) : (
            <ul className="divide-y divide-neutral-100">
              {d.recentInquiries.map((q) => (
                <li key={q.id} className="py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{q.name}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {q.type}
                    </Badge>
                    <span className="ml-auto text-[10px] text-neutral-400">
                      {timeAgo(q.created_at)}
                    </span>
                  </div>
                  <div className="text-xs text-neutral-500">{q.email}</div>
                  {q.message && (
                    <div className="mt-1 line-clamp-2 text-sm text-neutral-700">
                      {q.message}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Obras pendientes de certificar */}
      {d.unceredWorks.length > 0 && (
        <Card
          title="Obras publicadas sin certificar"
          href="/admin/works"
          linkLabel="Ver todas"
        >
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {d.unceredWorks.map((w) => (
              <li key={w.id}>
                <Link
                  href={`/admin/works/${w.id}`}
                  className="group block overflow-hidden rounded-md border border-neutral-200 bg-white"
                >
                  <div className="relative aspect-square bg-neutral-100">
                    {w.primary_image_url && (
                      <Image
                        src={w.primary_image_url}
                        alt={w.title_es}
                        fill
                        sizes="150px"
                        className="object-cover transition group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="truncate p-2 text-xs">{w.title_es}</div>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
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
      className={`rounded-lg border bg-white p-3 ${
        accent ? "border-emerald-200" : "border-neutral-200"
      }`}
    >
      <div className="text-xs text-neutral-500">{label}</div>
      <div
        className={`mt-1 text-2xl font-semibold ${
          accent ? "text-emerald-700" : "text-neutral-900"
        }`}
      >
        {value}
      </div>
    </div>
  );
}

function Card({
  title,
  href,
  linkLabel,
  children,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-neutral-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-medium">{title}</h2>
        {href && (
          <Link
            href={href}
            className="text-xs text-neutral-500 hover:text-neutral-900"
          >
            {linkLabel ?? "Ver más"} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <p className="text-sm text-neutral-400">{text}</p>;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(iso).toLocaleDateString("es");
}
