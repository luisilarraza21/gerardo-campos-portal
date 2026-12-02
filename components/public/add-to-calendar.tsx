"use client";

/**
 * Widget "Agregar al calendario" — modal/dropdown con opciones:
 * Google Calendar · Apple/ICS · Outlook Web.
 * Recibe los datos del evento y arma los URLs correspondientes.
 */
import { useState } from "react";
import { useLocale } from "next-intl";

type Props = {
  title: string;
  description?: string | null;
  startsAt: Date;
  endsAt?: Date | null;
  durationMinutes?: number | null;
  venue?: string | null;
  city?: string | null;
  country?: string | null;
};

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

function toIcsDate(d: Date): string {
  // Formato UTC sin separadores: 20260609T230700Z
  return (
    d.getUTCFullYear().toString() +
    pad(d.getUTCMonth() + 1) +
    pad(d.getUTCDate()) +
    "T" +
    pad(d.getUTCHours()) +
    pad(d.getUTCMinutes()) +
    pad(d.getUTCSeconds()) +
    "Z"
  );
}

function computeEnd(start: Date, end?: Date | null, durationMin?: number | null) {
  if (end) return end;
  if (durationMin) return new Date(start.getTime() + durationMin * 60_000);
  return new Date(start.getTime() + 2 * 60 * 60 * 1000); // default 2h
}

function joinLocation(p: Props): string {
  return [p.venue, p.city, p.country].filter(Boolean).join(", ");
}

// Top-level (fuera del componente) para evitar react-hooks/purity en Date.now()
function buildIcs(input: {
  title: string;
  start: Date;
  end: Date;
  location: string;
  description: string;
}): string {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Gerardo Campos Estudio//GCE-ID-001//ES",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@innova-art-passport`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(input.start)}`,
    `DTEND:${toIcsDate(input.end)}`,
    `SUMMARY:${input.title.replace(/[,;]/g, " ")}`,
    input.location ? `LOCATION:${input.location.replace(/[,;]/g, " ")}` : "",
    input.description
      ? `DESCRIPTION:${input.description.replace(/[,;]/g, " ")}`
      : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}

export function AddToCalendar(props: Props) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);

  const start = new Date(props.startsAt);
  const end = computeEnd(start, props.endsAt ?? null, props.durationMinutes ?? null);
  const location = joinLocation(props);
  const description = (props.description ?? "").replace(/\n/g, " ").slice(0, 800);

  const googleUrl =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(props.title)}` +
    `&dates=${toIcsDate(start)}/${toIcsDate(end)}` +
    `&details=${encodeURIComponent(description)}` +
    `&location=${encodeURIComponent(location)}`;

  const outlookUrl =
    "https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent" +
    `&subject=${encodeURIComponent(props.title)}` +
    `&startdt=${start.toISOString()}` +
    `&enddt=${end.toISOString()}` +
    `&body=${encodeURIComponent(description)}` +
    `&location=${encodeURIComponent(location)}`;


  const isEs = locale === "es";
  const labels = {
    button: isEs ? "+ Agregar al calendario" : "+ Add to calendar",
    google: "Google Calendar",
    apple: isEs ? "Apple Calendar (.ics)" : "Apple Calendar (.ics)",
    outlook: "Outlook",
    close: isEs ? "Cerrar" : "Close",
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-md border border-gce-concrete/15 bg-gce-structure-soft px-3 py-1.5 text-xs font-medium text-bone/85 hover:border-gce-accent hover:text-bone"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <rect
            x="3"
            y="5"
            width="18"
            height="16"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M3 9h18M8 3v4M16 3v4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        {labels.button}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/40 px-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-gce-structure-soft p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <div className="text-xs uppercase tracking-wider text-bone/65">
                  {isEs ? "Agregar a tu calendario" : "Add to your calendar"}
                </div>
                <div className="mt-1 font-medium">{props.title}</div>
                <div className="text-xs text-bone/65">
                  {start.toLocaleString(locale, {
                    dateStyle: "full",
                    timeStyle: "short",
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-bone/55 hover:bg-gce-structure-soft"
                aria-label={labels.close}
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <a
                href={googleUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-md border border-gce-concrete/15 px-3 py-2.5 text-sm hover:border-gce-accent"
                onClick={() => setOpen(false)}
              >
                <span>{labels.google}</span>
                <span className="text-bone/55">→</span>
              </a>
              <button
                type="button"
                className="flex w-full items-center justify-between rounded-md border border-gce-concrete/15 px-3 py-2.5 text-left text-sm hover:border-gce-accent"
                onClick={() => {
                  const ics = buildIcs({
                    title: props.title,
                    start,
                    end,
                    location,
                    description,
                  });
                  const blob = new Blob([ics], {
                    type: "text/calendar;charset=utf-8",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = `${slugify(props.title)}.ics`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                  setOpen(false);
                }}
              >
                <span>{labels.apple}</span>
                <span className="text-bone/55">↓</span>
              </button>
              <a
                href={outlookUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-md border border-gce-concrete/15 px-3 py-2.5 text-sm hover:border-gce-accent"
                onClick={() => setOpen(false)}
              >
                <span>{labels.outlook}</span>
                <span className="text-bone/55">→</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
