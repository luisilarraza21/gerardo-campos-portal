"use client";

/**
 * La ventana de Penguin dentro del portal: el estudio dibuja el marco (pestañas
 * Love / Summer / La isla y los atajos a cada sección) y adentro corre el sitio
 * de Penguin tal cual, en un iframe con scroll propio.
 *
 * - Love / Summer → copia del portal (`/pel/*.html?embed=1`): las solicitudes
 *   llegan a /admin/penguin. El modo `embed` (script en el <head> de esas
 *   páginas) oculta su cabecera, su pie y "El artista", y avisa por
 *   postMessage cuando un enlace interno pide cambiar de pestaña.
 * - La isla → `/pel/mundo.html?embed=1`. Sus obras (los pingüinos bautizados)
 *   llegan del sitio de Rafael por la reescritura `/pel/obras/*` de next.config.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type View = "love" | "summer" | "isla";

export type PenguinWindowLabels = {
  love: string;
  summer: string;
  island: string;
  collections: string;
  sections: string;
  fullscreen: string;
  frameTitle: string;
  islandTitle: string;
  links: { id: string; label: string }[];
};

function isView(v: unknown): v is View {
  return v === "love" || v === "summer" || v === "isla";
}

export function PenguinWindow({
  locale,
  labels,
}: {
  locale: string;
  labels: PenguinWindowLabels;
}) {
  const [view, setView] = useState<View>("love");
  const frame = useRef<HTMLIFrameElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  // Alto de la doble cabecera (la del estudio + esta barra): la barra se pega
  // debajo de la del estudio y la página de Penguin llena el resto de la pantalla.
  const [top, setTop] = useState(0);
  const [barH, setBarH] = useState(0);

  useEffect(() => {
    const studio = document.querySelector<HTMLElement>("header.sticky");
    const measure = () => {
      setTop(studio?.offsetHeight ?? 0);
      setBarH(bar.current?.offsetHeight ?? 0);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (studio) ro.observe(studio);
    if (bar.current) ro.observe(bar.current);
    return () => ro.disconnect();
  }, []);

  const page = view === "isla" ? "mundo" : view === "summer" ? "summer" : "index";
  const src = `/pel/${page}.html?embed=1&lang=${locale === "en" ? "en" : "es"}`;

  const show = useCallback((v: View, scroll = false) => {
    setView(v);
    if (scroll) root.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  // Enlaces de la página (#isla, #summer…) y avisos desde el iframe.
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1);
      if (isView(h)) show(h, true);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const v = (e.data as { pel?: unknown } | null)?.pel;
      if (isView(v)) show(v);
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("message", onMessage);
    };
  }, [show]);

  const goTo = (id: string) => {
    // Solo se desplaza el interior de la ventana, no la página del estudio.
    const win = frame.current?.contentWindow;
    const el = frame.current?.contentDocument?.getElementById(id);
    if (!win || !el) return;
    win.scrollTo({ top: el.getBoundingClientRect().top + win.scrollY, behavior: "smooth" });
  };

  const tab = (v: View, label: string) => (
    <button
      type="button"
      aria-pressed={view === v}
      onClick={() => show(v)}
      className={cn(
        "display shrink-0 border-b-[3px] pb-3.5 pt-4 text-lg transition sm:text-xl",
        view === v
          ? "border-gce-accent text-gce-canvas"
          : "border-transparent text-gce-concrete hover:text-gce-canvas",
      )}
    >
      {label}
    </button>
  );

  return (
    <div ref={root} id="ventana" style={{ scrollMarginTop: top }}>
      <div
        ref={bar}
        style={{ top }}
        className="sticky z-10 border-b border-gce-concrete/35 bg-[#162029] px-4 sm:px-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8">
          <div role="group" aria-label={labels.collections} className="flex gap-5 overflow-x-auto overflow-y-hidden [scrollbar-width:none] sm:gap-7">
            {tab("love", labels.love)}
            {tab("summer", labels.summer)}
            {tab("isla", labels.island)}
          </div>
          <a
            href={`/pel/${page}.html`}
            target="_blank"
            rel="noreferrer"
            className="eyebrow hidden py-4 text-gce-concrete transition hover:text-gce-accent sm:block"
          >
            {labels.fullscreen} ↗
          </a>
        </div>
        {view !== "isla" && (
          <nav
            aria-label={labels.sections}
            className="eyebrow flex gap-5 overflow-x-auto whitespace-nowrap border-t border-gce-concrete/20 py-3 text-gce-concrete sm:gap-7"
          >
            {labels.links.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => goTo(l.id)}
                className="uppercase transition hover:text-gce-accent"
              >
                {l.label}
              </button>
            ))}
          </nav>
        )}
      </div>
      <iframe
        key={view}
        ref={frame}
        src={src}
        title={view === "isla" ? labels.islandTitle : labels.frameTitle}
        allow="accelerometer; gyroscope; fullscreen"
        style={{ height: `calc(100svh - ${top + barH}px)` }}
        className="block min-h-[480px] w-full bg-[#121b24]"
      />
    </div>
  );
}
