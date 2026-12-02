"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Telemetría futura iría acá. Hoy solo log a consola del cliente.
    console.error("[app-error]", error);
  }, [error]);

  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-50 px-4 text-center">
      <div className="space-y-4">
        <p className="text-xs uppercase tracking-widest text-red-500">Error</p>
        <h1 className="text-3xl font-semibold text-neutral-900">
          Algo se rompió
        </h1>
        <p className="max-w-md text-neutral-600">
          Disculpa. Prueba refrescar; si sigue pasando, contacta al artista.
        </p>
        {error.digest && (
          <p className="font-mono text-[10px] text-neutral-400">
            ref: {error.digest}
          </p>
        )}
        <button
          type="button"
          onClick={reset}
          className="inline-block rounded-md border border-neutral-900 px-4 py-2 text-sm font-medium hover:bg-neutral-900 hover:text-white"
        >
          Reintentar
        </button>
      </div>
    </main>
  );
}
