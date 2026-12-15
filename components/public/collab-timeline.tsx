"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CollabLogo } from "@/lib/public/collab-logos";

export type CollabItem = {
  id: string;
  title: string;
  partner: string | null;
  year: number | null;
  place: string;
  description: string | null;
  logo: CollabLogo | null;
  externalUrl: string | null;
};

/**
 * Ancho del logo (en % de la caja 4:3) para que todos ocupen una superficie
 * parecida: los apaisados no se ven diminutos ni los cuadrados gigantes.
 * Área objetivo ~22 % de la caja; tope 82 % de ancho y 66 % de alto.
 */
function logoWidth(aspect: number): string {
  const boxRatio = 3 / 4; // alto / ancho de la caja
  const w = Math.min(Math.sqrt(0.22 * boxRatio * aspect), 0.82, 0.66 * boxRatio * aspect);
  return `${(w * 100).toFixed(1)}%`;
}

export type CollabLabels = {
  /** Nombre accesible del carrusel. */
  region: string;
  hint: string;
  previous: string;
  next: string;
  years: string;
  viewProject: string;
  noDate: string;
};

/**
 * Colaboraciones en orden cronológico sobre un carril lateral.
 * La tarjeta que queda al centro se acerca (escala y opacidad según su
 * distancia al centro) y su detalle completo se muestra debajo.
 * Sin JavaScript o con movimiento reducido el carril se desliza igual,
 * solo que sin el efecto de acercamiento.
 */
export function CollabTimeline({
  items,
  labels,
}: {
  items: CollabItem[];
  labels: CollabLabels;
}) {
  const trackRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const center = rect.left + rect.width / 2;
      const reach = Math.max(rect.width * 0.6, 1);
      let best = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      track
        .querySelectorAll<HTMLElement>("[data-card]")
        .forEach((card, index) => {
          const box = card.getBoundingClientRect();
          const distance = Math.abs(box.left + box.width / 2 - center);
          if (distance < bestDistance) {
            bestDistance = distance;
            best = index;
          }
          const focus = reduce ? 1 : Math.max(0, 1 - distance / reach);
          card.style.setProperty("--focus", focus.toFixed(3));
        });
      setActive(best);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    track.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      track.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items.length]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.min(Math.max(index, 0), items.length - 1);
    const card = track.querySelectorAll<HTMLElement>("[data-card]")[clamped];
    if (!card) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // Se mueve solo el carril: scrollIntoView también desplazaría la página.
    track.scrollTo({
      left: card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  // Primer índice de cada año, para saltar desde la regla de años.
  const yearStops: { year: number; index: number }[] = [];
  items.forEach((item, index) => {
    if (item.year === null) return;
    if (yearStops[yearStops.length - 1]?.year === item.year) return;
    yearStops.push({ year: item.year, index });
  });
  const activeYear = items[active]?.year ?? null;
  const total = String(items.length).padStart(2, "0");
  const progress =
    items.length > 1 ? (active / (items.length - 1)) * 100 : 100;

  return (
    <div>
      {/* Regla de años */}
      {yearStops.length > 1 && (
        <nav aria-label={labels.years} className="mb-6 overflow-x-auto">
          <ul className="flex min-w-max items-center gap-1">
            {yearStops.map((stop) => {
              const current = stop.year === activeYear;
              return (
                <li key={stop.year}>
                  <button
                    type="button"
                    onClick={() => goTo(stop.index)}
                    aria-current={current ? "true" : undefined}
                    className={`display px-3 py-1.5 text-lg transition-colors sm:text-xl ${
                      current
                        ? "bg-gce-accent text-gce-structure"
                        : "text-bone/55 hover:text-gce-accent"
                    }`}
                  >
                    {stop.year}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {/* Línea de avance */}
      <div aria-hidden className="h-0.5 w-full bg-gce-concrete/20">
        <div
          className="h-full bg-gce-accent transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Carril lateral */}
      <div className="relative -mx-4 mt-2">
        <ol
          ref={trackRef}
          tabIndex={0}
          aria-label={labels.region}
          className="flex snap-x snap-mandatory items-center overflow-x-auto overscroll-x-contain px-[calc(50%-min(36vw,11rem))] py-10 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-gce-accent [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, index) => {
            const current = index === active;
            return (
              <li
                key={item.id}
                data-card
                className="w-[min(72vw,22rem)] shrink-0 snap-center px-2"
              >
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-current={current ? "true" : undefined}
                  className={`block w-full origin-center border-2 bg-gce-structure-soft text-left transition-colors gce-badge ${
                    current
                      ? "border-gce-accent"
                      : "border-gce-concrete/15 hover:border-gce-concrete/50"
                  }`}
                  style={{
                    transform:
                      "scale(calc(0.8 + 0.2 * var(--focus, 1)))",
                    opacity: "calc(0.4 + 0.6 * var(--focus, 1))",
                  }}
                >
                  {item.logo ? (
                    // Panel Lienzo (BRAND.md: superficie tipo papel). Los logos son
                    // SVG transparentes: en escala de grises fuera de foco y en su
                    // color original en la tarjeta activa. Sin filtros de silueta:
                    // logos con calados (Pepsi, Hard Rock, Cacique) se perderían.
                    <span className="relative grid aspect-[4/3] place-items-center bg-gce-canvas">
                      {item.logo.aspect ? (
                        <Image
                          src={item.logo.src}
                          alt=""
                          width={400}
                          height={Math.round(400 / item.logo.aspect)}
                          unoptimized
                          className={`h-auto transition-[filter] duration-300 motion-reduce:transition-none ${
                            current ? "" : "grayscale"
                          }`}
                          style={{ width: logoWidth(item.logo.aspect) }}
                        />
                      ) : (
                        <Image
                          src={item.logo.src}
                          alt=""
                          fill
                          sizes="(min-width: 640px) 352px, 72vw"
                          className={`object-contain p-8 transition-[filter] duration-300 motion-reduce:transition-none ${
                            current ? "" : "grayscale"
                          }`}
                        />
                      )}
                    </span>
                  ) : (
                    // Sin logo todavía: el nombre de la marca ocupa su lugar.
                    <span className="grid aspect-[4/3] place-items-center bg-gce-structure px-5 text-center">
                      <span className="display text-3xl uppercase leading-none text-bone/85 text-balance">
                        {item.partner ?? item.title}
                      </span>
                    </span>
                  )}
                  <span className="block p-4">
                    <span className="display block text-xs uppercase tracking-[0.18em] text-gce-accent">
                      {item.year ?? labels.noDate}
                    </span>
                    <span className="display mt-1 block truncate text-lg uppercase text-bone">
                      {item.title}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Controles */}
      <div className="flex items-center justify-between gap-4">
        <p className="eyebrow text-bone/55">{labels.hint}</p>
        <div className="flex shrink-0 items-center gap-3">
          <span className="display text-sm tracking-[0.18em] text-bone/75">
            <span className="text-gce-accent">
              {String(active + 1).padStart(2, "0")}
            </span>{" "}
            / {total}
          </span>
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label={labels.previous}
            className="grid h-11 w-11 place-items-center border-2 border-gce-canvas/30 text-gce-canvas transition hover:border-gce-accent hover:text-gce-accent disabled:opacity-30 disabled:hover:border-gce-canvas/30 disabled:hover:text-gce-canvas"
          >
            <span aria-hidden>←</span>
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={active === items.length - 1}
            aria-label={labels.next}
            className="grid h-11 w-11 place-items-center border-2 border-gce-canvas/30 text-gce-canvas transition hover:border-gce-accent hover:text-gce-accent disabled:opacity-30 disabled:hover:border-gce-canvas/30 disabled:hover:text-gce-canvas"
          >
            <span aria-hidden>→</span>
          </button>
        </div>
      </div>

      {/* Detalle de la colaboración en foco. Todas van en el HTML (buscadores);
          solo se muestra la que está al centro. */}
      <div
        aria-live="polite"
        className="mt-8 min-h-[18rem] border-l-2 border-gce-accent pl-6 sm:pl-10"
      >
        {items.map((item, index) => (
          <article key={item.id} hidden={index !== active}>
            <div className="display text-6xl leading-none text-gce-accent sm:text-8xl">
              {item.year ?? "—"}
            </div>
            {item.partner && (
              <div className="eyebrow mt-5 text-gce-accent">{item.partner}</div>
            )}
            <h3 className="display mt-2 text-3xl uppercase text-bone text-balance sm:text-5xl">
              {item.title}
            </h3>
            {item.place && (
              <div className="mt-3 text-sm uppercase tracking-[0.18em] text-bone/65">
                {item.place}
              </div>
            )}
            {item.description && (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-bone/85 sm:text-lg">
                {item.description}
              </p>
            )}
            {item.externalUrl && (
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex border-2 border-gce-canvas/30 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-gce-canvas transition hover:border-gce-accent hover:text-gce-accent"
              >
                {labels.viewProject} →
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
