"use client";

import { useEffect, useRef } from "react";

/**
 * "La línea" de Gerardo como hilo entre secciones: se dibuja al entrar en
 * pantalla. Sin JavaScript o con movimiento reducido se ve completa.
 */
export function LineThread() {
  const ref = useRef<SVGPathElement>(null);

  useEffect(() => {
    const path = ref.current;
    if (!path) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    path.style.strokeDasharray = "1";
    path.style.strokeDashoffset = "1";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        path.style.transition = "stroke-dashoffset 1.6s ease-out";
        path.style.strokeDashoffset = "0";
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(path.ownerSVGElement ?? path);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-hidden className="bg-gce-structure py-2">
      <svg
        viewBox="0 0 1200 90"
        preserveAspectRatio="xMidYMid slice"
        className="block h-14 w-full text-gce-accent sm:h-20"
        fill="none"
      >
        <path
          ref={ref}
          pathLength={1}
          d="M0 58 C 130 18, 250 78, 390 52 S 600 2, 730 30 S 920 92, 1050 62 S 1160 32, 1200 24"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
