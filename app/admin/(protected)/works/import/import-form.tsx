"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { importWorksCsv, type ImportResult } from "./actions";

export function ImportForm() {
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<ImportResult | null>(null);

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          const r = await importWorksCsv(formData);
          setResult(r);
          if (r.errors.length === 0) {
            toast.success(
              `Importadas: ${r.created} creadas, ${r.updated} actualizadas.`,
            );
          } else {
            toast.error(`Con errores: ver detalle abajo`);
          }
        });
      }}
      className="space-y-4"
      encType="multipart/form-data"
    >
      <input
        type="file"
        name="csv"
        accept=".csv,text/csv"
        required
        className="block w-full text-sm"
      />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Procesando..." : "Importar"}
      </Button>

      {result && (
        <div className="space-y-3 rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-2xl font-semibold">{result.total}</div>
              <div className="text-xs text-neutral-500">filas leídas</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-emerald-700">
                {result.created}
              </div>
              <div className="text-xs text-neutral-500">creadas</div>
            </div>
            <div>
              <div className="text-2xl font-semibold text-blue-700">
                {result.updated}
              </div>
              <div className="text-xs text-neutral-500">actualizadas</div>
            </div>
          </div>
          {result.errors.length > 0 && (
            <details open className="text-xs">
              <summary className="cursor-pointer font-medium text-red-700">
                {result.errors.length} error
                {result.errors.length === 1 ? "" : "es"}
              </summary>
              <ul className="mt-2 space-y-1">
                {result.errors.map((e, i) => (
                  <li key={i} className="text-red-700">
                    fila {e.row}
                    {e.slug ? ` (${e.slug})` : ""}: {e.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </form>
  );
}
