/**
 * Vista mensual de eventos. Server Component que recibe ?ym=YYYY-MM
 * para navegar; default es mes actual.
 */
import Link from "next/link";
import { requireArtist } from "@/lib/admin/get-artist";
import { createAdminClient } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Calendario · Admin" };

function parseYm(ym?: string): { year: number; month: number } {
  if (ym && /^\d{4}-\d{2}$/.test(ym)) {
    const [y, m] = ym.split("-").map(Number);
    return { year: y!, month: m! - 1 };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];
const DOW = ["L", "M", "X", "J", "V", "S", "D"];

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ ym?: string }>;
}) {
  const { ym } = await searchParams;
  const { year, month } = parseYm(ym);
  const { artist } = await requireArtist();
  const admin = createAdminClient();

  const monthStart = new Date(Date.UTC(year, month, 1));
  const monthEnd = new Date(Date.UTC(year, month + 1, 1));

  const { data: events } = await admin
    .from("events")
    .select(
      "id, slug, title_es, starts_at, max_capacity, current_reservations, is_published, event_type",
    )
    .eq("artist_id", artist.id)
    .gte("starts_at", monthStart.toISOString())
    .lt("starts_at", monthEnd.toISOString())
    .order("starts_at", { ascending: true });

  // Mapear eventos por día del mes (1..31)
  const byDay = new Map<number, typeof events>();
  for (const e of events ?? []) {
    const d = new Date(e.starts_at).getDate();
    const arr = byDay.get(d) ?? [];
    arr.push(e);
    byDay.set(d, arr);
  }

  // Grid de días: empieza por lunes ISO
  // weekday Sun=0..Sat=6 → convertir a Mon=0..Sun=6
  const firstDow = (monthStart.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Filas: incluye blanks antes del día 1
  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const prevYm = formatYm(year, month - 1);
  const nextYm = formatYm(year, month + 1);
  const today = new Date();
  const isCurrent =
    today.getFullYear() === year && today.getMonth() === month;
  const todayDate = today.getDate();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {MONTH_NAMES[month]} {year}
          </h1>
          <p className="text-sm text-neutral-500">
            {events?.length ?? 0} evento{events?.length === 1 ? "" : "s"} este
            mes.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href={`/admin/calendar?ym=${prevYm}`}
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            ← Mes anterior
          </Link>
          <Link
            href="/admin/calendar"
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            Hoy
          </Link>
          <Link
            href={`/admin/calendar?ym=${nextYm}`}
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            Mes siguiente →
          </Link>
        </div>
      </header>

      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white">
        {/* Header días */}
        <div className="grid grid-cols-7 border-b border-neutral-200 bg-neutral-50 text-center text-xs font-medium text-neutral-500">
          {DOW.map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>
        {/* Grid */}
        <div className="grid grid-cols-7">
          {cells.map((d, i) => {
            const evs = d ? byDay.get(d) ?? [] : [];
            const isToday = isCurrent && d === todayDate;
            return (
              <div
                key={i}
                className={`min-h-[100px] border-b border-r border-neutral-100 p-1.5 sm:min-h-[120px] ${
                  isToday ? "bg-amber-50/40" : ""
                } ${d === null ? "bg-neutral-50/40" : ""}`}
              >
                {d !== null && (
                  <>
                    <div
                      className={`mb-1 text-xs ${
                        isToday
                          ? "font-semibold text-amber-700"
                          : "text-neutral-500"
                      }`}
                    >
                      {d}
                    </div>
                    <ul className="space-y-1">
                      {evs.map((e) => {
                        const left = e.max_capacity - e.current_reservations;
                        const full = left <= 0;
                        return (
                          <li key={e.id}>
                            <Link
                              href={`/admin/events/${e.id}`}
                              className={`block truncate rounded px-1.5 py-0.5 text-[11px] hover:bg-neutral-100 ${
                                full
                                  ? "bg-red-100 text-red-900"
                                  : e.is_published
                                    ? "bg-emerald-100 text-emerald-900"
                                    : "bg-neutral-100 text-neutral-600"
                              }`}
                              title={`${e.title_es} — ${e.current_reservations}/${e.max_capacity}`}
                            >
                              {new Date(e.starts_at).toLocaleTimeString("es", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}{" "}
                              {e.title_es}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Leyenda */}
      <div className="flex flex-wrap gap-3 text-xs text-neutral-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-emerald-100" />{" "}
          Publicado con cupos
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-red-100" /> Lleno
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded bg-neutral-100" />{" "}
          Borrador
        </span>
        <Badge variant="outline" className="ml-auto">
          Hoy:{" "}
          {today.toLocaleDateString("es", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
        </Badge>
      </div>
    </div>
  );
}

function formatYm(year: number, month: number): string {
  // Normalizar overflow / underflow
  while (month < 0) {
    month += 12;
    year -= 1;
  }
  while (month > 11) {
    month -= 12;
    year += 1;
  }
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}
