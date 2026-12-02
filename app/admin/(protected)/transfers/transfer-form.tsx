"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { transferWork } from "./actions";

type Owner = { id: string; name: string; email: string | null };

export function TransferForm({
  workId,
  workTitle,
  owners,
}: {
  workId: string;
  workTitle: string;
  owners: Owner[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"existing" | "new">(
    owners.length > 0 ? "existing" : "new",
  );

  const today = new Date().toISOString().slice(0, 10);

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const res = await transferWork(formData);
          if (res?.error) {
            setError(res.error);
            toast.error(res.error);
          }
        });
      }}
      className="space-y-5"
    >
      <input type="hidden" name="work_id" value={workId} />

      <div className="rounded-md border border-neutral-200 bg-neutral-50 p-3 text-sm">
        Obra: <strong>{workTitle}</strong>
      </div>

      <fieldset className="space-y-3">
        <legend className="text-xs uppercase tracking-wider text-neutral-500">
          Coleccionista
        </legend>
        <div className="flex gap-2 text-sm">
          {owners.length > 0 && (
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="_mode"
                checked={mode === "existing"}
                onChange={() => setMode("existing")}
              />
              Elegir existente
            </label>
          )}
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="_mode"
              checked={mode === "new"}
              onChange={() => setMode("new")}
            />
            Crear nuevo
          </label>
        </div>

        {mode === "existing" && owners.length > 0 && (
          <select
            name="owner_id"
            defaultValue={owners[0]?.id}
            className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
            required={mode === "existing"}
          >
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
                {o.email ? ` · ${o.email}` : ""}
              </option>
            ))}
          </select>
        )}

        {mode === "new" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="new_owner_name">Nombre</Label>
              <Input
                id="new_owner_name"
                name="new_owner_name"
                required={mode === "new"}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new_owner_email">Email</Label>
              <Input id="new_owner_email" name="new_owner_email" type="email" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new_owner_country">País</Label>
              <Input id="new_owner_country" name="new_owner_country" />
            </div>
            <label className="flex items-center gap-2 self-end pb-1 text-sm">
              <input
                type="checkbox"
                name="new_owner_anonymous"
                className="h-4 w-4 rounded border-neutral-300"
              />
              Mostrar como &quot;Colección privada&quot; en certificado
            </label>
          </div>
        )}
      </fieldset>

      <fieldset className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="acquired_at">Fecha de adquisición</Label>
          <Input
            id="acquired_at"
            name="acquired_at"
            type="date"
            defaultValue={today}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="acquired_from">Adquirida de</Label>
          <select
            id="acquired_from"
            name="acquired_from"
            defaultValue="artist"
            className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
          >
            <option value="artist">El artista</option>
            <option value="collector">Otro coleccionista</option>
            <option value="gallery">Galería</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="acquired_via">Vía</Label>
          <select
            id="acquired_via"
            name="acquired_via"
            defaultValue="direct_sale"
            className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
          >
            <option value="direct_sale">Venta directa</option>
            <option value="auction">Subasta</option>
            <option value="gift">Regalo / Donación</option>
          </select>
        </div>
      </fieldset>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notas internas (opcional)</Label>
        <Textarea id="notes" name="notes" rows={3} />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="send_email"
          defaultChecked
          className="h-4 w-4 rounded border-neutral-300"
        />
        <span>
          Notificar al coleccionista por email con el link al certificado
          {" "}
          <span className="text-xs text-neutral-400">
            (requiere RESEND_API_KEY configurada)
          </span>
        </span>
      </label>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Transfiriendo..." : "Confirmar transferencia"}
        </Button>
      </div>
    </form>
  );
}
