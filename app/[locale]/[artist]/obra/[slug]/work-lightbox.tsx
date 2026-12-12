"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArtworkFrame } from "@/components/public/artwork-frame";

type Img = { url: string; alt: string };

/**
 * Galería con visor emergente (lightbox): zoom con rueda / botones / doble clic
 * / pellizco, arrastrar para mover, navegación ‹ ›, cerrar con Esc o el fondo.
 * `layout="strip"` = tira de miniaturas pequeñas; `"grid"` = grilla grande.
 */
export function WorkLightbox({
  images,
  layout = "grid",
  hint,
}: {
  images: Img[];
  layout?: "grid" | "strip";
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);

  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragStart = useRef<{ x: number; y: number; tx: number; ty: number } | null>(null);
  const pinchStart = useRef<{ dist: number; scale: number } | null>(null);
  const dragging = useRef(false);

  const reset = useCallback(() => {
    setScale(1);
    setTx(0);
    setTy(0);
  }, []);

  const openAt = (i: number) => {
    setIndex(i);
    reset();
    setOpen(true);
  };
  const close = useCallback(() => setOpen(false), []);
  const go = useCallback(
    (d: number) => {
      setIndex((p) => (p + d + images.length) % images.length);
      reset();
    },
    [images.length, reset],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close, go]);

  const zoomBy = (f: number) =>
    setScale((s) => Math.min(5, Math.max(1, +(s * f).toFixed(3))));

  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      dragStart.current = { x: e.clientX, y: e.clientY, tx, ty };
      dragging.current = false;
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchStart.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale };
      dragStart.current = null;
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinchStart.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      setScale(
        Math.min(5, Math.max(1, pinchStart.current.scale * (dist / pinchStart.current.dist))),
      );
    } else if (pointers.current.size === 1 && dragStart.current && scale > 1) {
      dragging.current = true;
      setTx(dragStart.current.tx + (e.clientX - dragStart.current.x));
      setTy(dragStart.current.ty + (e.clientY - dragStart.current.y));
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchStart.current = null;
    if (pointers.current.size === 0) dragStart.current = null;
    if (scale <= 1) {
      setTx(0);
      setTy(0);
    }
  };

  const ctrlBtn =
    "flex h-9 min-w-9 items-center justify-center rounded-md border border-bone/20 px-3 text-bone hover:border-gce-accent hover:text-gce-accent transition";

  const thumbs =
    layout === "strip" ? (
      // Miniaturas de alto fijo: el ancho de cada marco sigue la proporción
      // de la obra, así la imagen lo cubre entero sin recortarse.
      <div className="flex flex-wrap gap-3">
        {images.map((img, i) => (
          <button
            type="button"
            key={img.url}
            onClick={() => openAt(i)}
            className="relative overflow-hidden border-2 border-gce-concrete/15 transition hover:border-gce-accent"
          >
            <Image
              src={img.url}
              alt={img.alt}
              width={320}
              height={320}
              sizes="160px"
              className="block h-20 w-auto max-w-[40vw] object-contain transition hover:scale-105 sm:h-24"
            />
          </button>
        ))}
      </div>
    ) : (
      // Grilla tipo mosaico: cada marco toma la proporción de su obra.
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {images.map((img, i) => (
          <button
            type="button"
            key={img.url}
            onClick={() => openAt(i)}
            className="group relative mb-5 block w-full break-inside-avoid transition hover:-translate-y-1"
          >
            <ArtworkFrame
              src={img.url}
              alt={img.alt}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              maxHeight="80svh"
              className="border-2 border-gce-concrete/15 gce-badge transition group-hover:border-gce-accent"
              imageClassName="transition group-hover:scale-105"
            >
              <span className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-gce-structure/75 px-2 py-1 text-[10px] uppercase tracking-wider text-bone opacity-0 transition group-hover:opacity-100">
                Ampliar
              </span>
            </ArtworkFrame>
          </button>
        ))}
      </div>
    );

  return (
    <>
      {thumbs}

      {open && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-gce-structure/95 backdrop-blur-sm"
          onClick={close}
        >
          <div
            className="flex items-center justify-between px-4 py-3"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs uppercase tracking-wider text-bone/60">
              {index + 1} / {images.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button type="button" className={ctrlBtn} onClick={() => zoomBy(0.83)} aria-label="Alejar">
                −
              </button>
              <button type="button" className={ctrlBtn} onClick={() => zoomBy(1.2)} aria-label="Acercar">
                +
              </button>
              <button type="button" className={ctrlBtn} onClick={reset}>
                Reset
              </button>
              <button type="button" className={ctrlBtn} onClick={close} aria-label="Cerrar">
                ✕
              </button>
            </div>
          </div>

          <div
            className="relative flex-1 touch-none select-none overflow-hidden"
            onClick={(e) => e.stopPropagation()}
            onWheel={(e) => zoomBy(e.deltaY < 0 ? 1.12 : 0.89)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={() => (scale > 1 ? reset() : setScale(2.5))}
            style={{ cursor: scale > 1 ? "grab" : "zoom-in" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={images[index].url}
              alt={images[index].alt}
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain p-2 sm:p-4"
              style={{
                transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
                transition: pointers.current.size ? "none" : "transform 120ms ease",
              }}
            />

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Anterior"
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-gce-structure/70 text-2xl text-bone hover:bg-gce-accent hover:text-gce-structure transition"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Siguiente"
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-gce-structure/70 text-2xl text-bone hover:bg-gce-accent hover:text-gce-structure transition"
                >
                  ›
                </button>
              </>
            )}
          </div>

          <div
            className="px-4 py-3 text-center text-[11px] text-bone/50"
            onClick={(e) => e.stopPropagation()}
          >
            {hint ?? "Rueda o pellizca para hacer zoom · arrastra para mover · Esc para cerrar"}
          </div>
        </div>
      )}
    </>
  );
}
