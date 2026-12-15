"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Marco que se adapta a la proporción real de la obra: la imagen cubre todo
 * el marco (sin bandas vacías) y nunca se recorta.
 *
 * - El ancho llena el contenedor (`100%`).
 * - Si se pasa `maxHeight` (p. ej. `"70svh"` o `"var(--frame-h)"`), el marco
 *   se achica en ancho para que la obra completa entre en esa altura.
 * - La proporción se lee de la imagen al cargar (`naturalWidth/naturalHeight`);
 *   hasta entonces se usa `initialRatio`.
 *
 * `children` se dibuja encima de la imagen (marcas de agua, etiquetas).
 */
export function ArtworkFrame({
  src,
  alt,
  sizes,
  priority,
  maxHeight,
  initialRatio = 4 / 5,
  className,
  imageClassName,
  children,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  maxHeight?: string;
  initialRatio?: number;
  className?: string;
  imageClassName?: string;
  children?: ReactNode;
}) {
  const [ratio, setRatio] = useState(initialRatio);

  return (
    <div
      className={cn("relative mx-auto overflow-hidden", className)}
      style={{
        aspectRatio: ratio,
        width: maxHeight ? `min(100%, calc(${maxHeight} * ${ratio}))` : "100%",
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-contain", imageClassName)}
        onLoad={(e) => {
          const img = e.currentTarget;
          if (img.naturalWidth && img.naturalHeight) {
            setRatio(img.naturalWidth / img.naturalHeight);
          }
        }}
      />
      {children}
    </div>
  );
}
