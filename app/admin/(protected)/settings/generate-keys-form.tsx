"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { generateKeypair } from "./actions";

export function GenerateKeysForm({ requireConfirm }: { requireConfirm: boolean }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const res = await generateKeypair(formData);
          if (res?.error) {
            setError(res.error);
            toast.error(res.error);
          } else if (res?.success) {
            setDone(true);
            toast.success("Claves generadas");
          }
        });
      }}
      className="flex flex-wrap items-end gap-3"
    >
      {requireConfirm && (
        <div>
          <label className="text-xs text-red-900/80">Confirmación</label>
          <Input
            name="confirm"
            placeholder="REGENERAR"
            className="mt-1 w-44"
            required
          />
        </div>
      )}
      <Button
        type="submit"
        disabled={isPending || done}
        variant={requireConfirm ? "destructive" : "default"}
      >
        {isPending
          ? "Generando..."
          : done
            ? "Listo — recarga la página"
            : requireConfirm
              ? "Regenerar claves"
              : "Generar mi par de claves"}
      </Button>
      {error && <p className="basis-full text-xs text-red-600">{error}</p>}
    </form>
  );
}
