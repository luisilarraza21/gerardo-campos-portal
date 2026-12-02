"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Error del admin: se muestra dentro del layout (con el menú lateral), en vez de
 * la pantalla pública "Algo se rompió" que tapa toda la página.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin-error]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg space-y-4 rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-900">
      <h1 className="text-lg font-semibold">No se pudo completar la acción</h1>
      <p>
        Algo falló en el servidor. Si estabas cargando una obra, vuelve a la
        página e inténtalo de nuevo: en una obra nueva, el texto que escribiste
        se recupera solo (las fotos hay que volver a elegirlas).
      </p>
      <p className="text-xs text-red-700">
        Si te pasa seguido, mándale a Luis la captura de esta pantalla
        {error.digest ? ` y este código: ${error.digest}` : ""}.
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-red-900 px-4 py-2 text-white hover:bg-red-800"
        >
          Reintentar
        </button>
        <Link
          href="/admin/works"
          className="rounded-md border border-red-300 px-4 py-2 hover:bg-red-100"
        >
          Volver a obras
        </Link>
      </div>
    </div>
  );
}
