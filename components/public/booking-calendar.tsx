"use client";

/**
 * Calendario público para solicitar fecha de UNA experiencia.
 *
 * - Vista mes con días marcados por color según cantidad de slots libres.
 * - Click en día con disponibilidad → muestra slots de hora libres.
 * - Click en slot → botón que abre el formulario de contacto con la
 *   experiencia y la fecha preferida. No crea una reserva: el estudio confirma.
 */

import { useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import type {
  AvailabilityBlock,
  AvailabilityRule,
  BookingOverlap,
  ExperienceColor,
  PublicExperience,
  Slot,
} from "@/lib/public/availability";
import { computeSlotsForDate } from "@/lib/public/availability";

const COLOR_DOT: Record<ExperienceColor, string> = {
  terracotta: "bg-gce-accent",
  ochre: "bg-gce-canvas",
  sage: "bg-gce-concrete",
  violet: "bg-gce-depth",
};

const COLOR_RING: Record<ExperienceColor, string> = {
  terracotta: "ring-gce-accent/40",
  ochre: "ring-gce-canvas/50",
  sage: "ring-gce-concrete/50",
  violet: "ring-gce-depth/40",
};

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
};

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}
function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function BookingCalendar({
  artistSlug,
  experience,
  rules,
  blocks,
  bookings,
}: {
  artistSlug: string;
  experience: PublicExperience;
  rules: AvailabilityRule[];
  blocks: AvailabilityBlock[];
  bookings: BookingOverlap[];
}) {
  const locale = useLocale();
  const isEs = locale === "es";
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => startOfMonth(today));
  const [selectedKey, setSelectedKey] = useState<string | null>(ymd(today));
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const maxDate = useMemo(
    () => new Date(today.getTime() + experience.max_advance_days * 86_400_000),
    [today, experience.max_advance_days],
  );

  const cells = useMemo(() => {
    const first = startOfMonth(cursor);
    const offset = (first.getDay() + 6) % 7; // Lunes=0
    const start = new Date(first);
    start.setDate(first.getDate() - offset);
    const arr: Date[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      arr.push(d);
    }
    return arr;
  }, [cursor]);

  // Mapa de slots por día (computado en cliente)
  const slotsByDay = useMemo(() => {
    const map = new Map<string, Slot[]>();
    for (const d of cells) {
      if (d < new Date(today.getFullYear(), today.getMonth(), today.getDate())) continue;
      if (d > maxDate) continue;
      const slots = computeSlotsForDate({
        date: d,
        durationMinutes: experience.duration_minutes,
        capacityPerSlot: experience.max_capacity_per_slot,
        minNoticeMinutes: experience.min_notice_minutes,
        rules,
        blocks,
        bookings,
      });
      if (slots.length > 0) map.set(ymd(d), slots);
    }
    return map;
  }, [cells, today, maxDate, experience, rules, blocks, bookings]);

  const selectedDate = selectedKey ? new Date(`${selectedKey}T00:00:00`) : null;
  const selectedSlots = selectedKey ? slotsByDay.get(selectedKey) ?? [] : [];

  const monthLabel = cursor.toLocaleDateString(locale, {
    month: "long",
    year: "numeric",
  });
  const weekdays = isEs
    ? ["L", "M", "M", "J", "V", "S", "D"]
    : ["M", "T", "W", "T", "F", "S", "S"];

  const dot = COLOR_DOT[experience.color] ?? "bg-gce-accent";
  const ring = COLOR_RING[experience.color] ?? "ring-gce-accent/40";

  return (
    <div className="overflow-hidden rounded-2xl border border-gce-concrete/15 bg-gce-structure-soft shadow-sm">
      {/* Header navegación */}
      <div className="flex items-center justify-between gap-3 border-b border-gce-concrete/15 bg-gce-structure-soft px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setCursor((c) => addMonths(c, -1))}
          disabled={cursor <= startOfMonth(today)}
          className="rounded-full border border-gce-accent/40 bg-gce-structure p-2 text-gce-accent transition hover:border-gce-accent hover:bg-gce-accent/20 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={isEs ? "Mes anterior" : "Previous month"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className="text-center">
          <div className="font-heading text-xl font-semibold first-letter:uppercase text-bone sm:text-2xl">
            {monthLabel}
          </div>
          <div className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-bone/65">
            {isEs ? "Elige un día disponible" : "Pick an available day"}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCursor((c) => addMonths(c, 1))}
          disabled={addMonths(cursor, 1) > maxDate}
          className="rounded-full border border-gce-accent/40 bg-gce-structure p-2 text-gce-accent transition hover:border-gce-accent hover:bg-gce-accent/20 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label={isEs ? "Mes siguiente" : "Next month"}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-7 border-b border-gce-concrete/15 bg-gce-structure px-2 py-2 text-center text-[10px] uppercase tracking-[0.16em] text-bone/65 sm:text-xs">
        {weekdays.map((d, i) => (
          <div key={i}>{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {cells.map((d, idx) => {
          const key = ymd(d);
          const inMonth = d.getMonth() === cursor.getMonth();
          const isToday = sameDay(d, today);
          const isSelected = key === selectedKey;
          const slots = slotsByDay.get(key);
          const hasAvail = !!slots && slots.length > 0;
          const isPast = d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
          const tooFar = d > maxDate;
          const disabled = !hasAvail || isPast || tooFar;

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled}
              onClick={() => {
                setSelectedKey(key);
                setSelectedSlot(null);
              }}
              className={`group relative flex aspect-square flex-col items-center justify-start gap-1 border-b border-r border-gce-concrete/15 p-1.5 text-left transition sm:p-2 ${
                isSelected && hasAvail
                  ? `bg-gce-accent/20 ring-2 ring-inset ${ring}`
                  : hasAvail
                    ? "bg-gce-structure hover:bg-gce-accent/20"
                    : "bg-gce-structure"
              } ${disabled ? "cursor-not-allowed" : ""}`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium sm:text-sm ${
                  isToday
                    ? "bg-gce-accent text-primary-foreground"
                    : !inMonth
                      ? "text-bone/20"
                      : disabled
                        ? "text-bone/30"
                        : "text-bone"
                }`}
              >
                {d.getDate()}
              </span>
              {hasAvail && (
                <div className="mt-auto flex items-center gap-1">
                  <span className={`h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${dot}`} />
                  <span className="text-[9px] font-semibold text-bone/65">
                    {slots!.length}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Slots del día seleccionado */}
      {selectedDate && (
        <div className="border-t border-gce-concrete/15 bg-gce-structure-soft px-4 py-5 sm:px-6">
          <div className="mb-3 font-heading text-lg font-semibold first-letter:uppercase text-bone">
            {selectedDate.toLocaleDateString(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
          {selectedSlots.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gce-concrete/15 bg-gce-structure px-4 py-6 text-center text-sm text-bone/65">
              {isEs
                ? "Sin horarios disponibles este día. Prueba otra fecha."
                : "No available slots this day. Try another date."}
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
              {selectedSlots.map((s) => {
                const start = new Date(s.startsAt);
                const isSel = selectedSlot?.startsAt === s.startsAt;
                return (
                  <button
                    key={s.startsAt}
                    type="button"
                    onClick={() => setSelectedSlot(s)}
                    className={`rounded-xl border px-2 py-3 text-center font-heading text-sm font-medium transition ${
                      isSel
                        ? "border-gce-accent bg-gce-accent text-primary-foreground shadow-md"
                        : "border-gce-concrete/15 bg-gce-structure text-bone hover:border-gce-accent/40 hover:bg-gce-accent/20"
                    }`}
                  >
                    <div>
                      {start.toLocaleTimeString(locale, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    {experience.max_capacity_per_slot > 1 && (
                      <div className={`text-[10px] uppercase tracking-wider ${isSel ? "text-primary-foreground/80" : "text-bone/65"}`}>
                        {s.remainingCapacity}/{s.totalCapacity} {s.totalCapacity === 1 ? (isEs ? "cupo" : "spot") : isEs ? "cupos" : "spots"}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Solicitud de fecha: la confirma el estudio */}
      {selectedSlot && (
        <div className="space-y-3 border-t border-gce-concrete/15 bg-gce-structure-soft px-4 py-5 sm:px-6">
          <div>
            <div className="text-xs uppercase tracking-[0.16em] text-bone/65">
              {isEs ? "Fecha preferida" : "Preferred date"}
            </div>
            <div className="font-heading text-lg font-semibold text-gce-accent first-letter:uppercase">
              {new Date(selectedSlot.startsAt).toLocaleString(locale, DATE_FORMAT)}
            </div>
          </div>
          <p className="rounded-lg border border-gce-accent/40 bg-gce-accent/10 px-3 py-2 text-xs text-gce-accent">
            {isEs
              ? "Es una solicitud: el estudio confirma la fecha. Valor a consulta, según el lugar y la logística."
              : "This is a request: the studio confirms the date. Price on request, depending on location and logistics."}
          </p>
          <Link
            href={`/${artistSlug}/contacto?experience=${experience.slug}&date=${encodeURIComponent(selectedSlot.startsAt)}`}
            className="flex h-11 w-full items-center justify-center rounded-full bg-gce-accent px-6 font-medium text-primary-foreground"
          >
            {isEs ? "Solicitar esta fecha" : "Request this date"}
          </Link>
        </div>
      )}
    </div>
  );
}
