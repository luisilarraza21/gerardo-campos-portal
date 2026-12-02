"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createAlly,
  updateAlly,
  toggleAllyActive,
  regenerateAllyLink,
  setAllyRequestStatus,
} from "./actions";

type Result = { error?: string; success?: boolean };

function useRun() {
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<Result>, okMsg: string, onOk?: () => void) =>
    start(async () => {
      const res = await fn();
      if (res.error) toast.error(res.error);
      else {
        toast.success(okMsg);
        onOk?.();
      }
    });
  return { pending, run };
}

export function CreateAllyForm({ defaultPct }: { defaultPct: number }) {
  const { pending, run } = useRun();
  const [key, setKey] = useState(0);

  return (
    <form
      key={key}
      action={(fd) =>
        run(() => createAlly(fd), "Aliado creado — copia su link", () =>
          setKey((k) => k + 1),
        )
      }
      className="grid gap-3 rounded-lg border border-neutral-200 bg-white p-4 sm:grid-cols-[1.4fr_1fr_110px_auto] sm:items-end"
    >
      <div className="space-y-1.5">
        <Label htmlFor="ally-name">Nombre del aliado</Label>
        <Input id="ally-name" name="name" required maxLength={120} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ally-contact">Contacto (interno)</Label>
        <Input
          id="ally-contact"
          name="contact"
          maxLength={120}
          placeholder="Teléfono o correo"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ally-pct">Comisión %</Label>
        <Input
          id="ally-pct"
          name="commission_pct"
          type="number"
          step="0.5"
          min={0}
          max={100}
          defaultValue={defaultPct}
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Creando…" : "Invitar aliado"}
      </Button>
    </form>
  );
}

export function CopyLink({ url }: { url: string }) {
  return (
    <Button
      type="button"
      variant="outline"
      className="text-xs"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          toast.success("Link de invitación copiado");
        } catch {
          toast.error("No se pudo copiar — selecciónalo y cópialo a mano");
        }
      }}
    >
      Copiar link de invitación
    </Button>
  );
}

export function AllyActions({
  id,
  isActive,
  commissionPct,
  name,
  contact,
  notes,
}: {
  id: string;
  isActive: boolean;
  commissionPct: number;
  name: string;
  contact: string | null;
  notes: string | null;
}) {
  const { pending, run } = useRun();
  const [editing, setEditing] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="ghost"
          className="text-xs"
          disabled={pending}
          onClick={() => setEditing((v) => !v)}
        >
          {editing ? "Cerrar edición" : "Editar / comisión"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="text-xs"
          disabled={pending}
          onClick={() =>
            run(
              () => toggleAllyActive(id),
              isActive ? "Acceso desactivado" : "Acceso reactivado",
            )
          }
        >
          {isActive ? "Desactivar acceso" : "Reactivar acceso"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="text-xs text-red-600"
          disabled={pending}
          onClick={() => {
            if (
              !window.confirm(
                "Se genera un link nuevo y el anterior deja de funcionar de inmediato. ¿Continuar?",
              )
            )
              return;
            run(() => regenerateAllyLink(id), "Link regenerado — copia el nuevo");
          }}
        >
          Regenerar link
        </Button>
      </div>

      {editing && (
        <form
          action={(fd) =>
            run(() => updateAlly(id, fd), "Aliado actualizado", () =>
              setEditing(false),
            )
          }
          className="grid gap-3 rounded-md border border-neutral-200 bg-neutral-50 p-3 sm:grid-cols-2"
        >
          <div className="space-y-1.5">
            <Label htmlFor={`n-${id}`}>Nombre</Label>
            <Input id={`n-${id}`} name="name" defaultValue={name} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`c-${id}`}>Contacto (interno)</Label>
            <Input id={`c-${id}`} name="contact" defaultValue={contact ?? ""} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`p-${id}`}>Comisión %</Label>
            <Input
              id={`p-${id}`}
              name="commission_pct"
              type="number"
              step="0.5"
              min={0}
              max={100}
              defaultValue={commissionPct}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={`o-${id}`}>Notas internas</Label>
            <Input id={`o-${id}`} name="notes" defaultValue={notes ?? ""} />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={pending}>
              Guardar
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

export function RequestActions({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const { pending, run } = useRun();
  if (status !== "pending") return null;
  return (
    <div className="flex gap-2">
      <Button
        type="button"
        variant="outline"
        className="text-xs"
        disabled={pending}
        onClick={() =>
          run(() => setAllyRequestStatus(id, "sent"), "Marcado como enviado")
        }
      >
        Marcar enviado
      </Button>
      <Button
        type="button"
        variant="ghost"
        className="text-xs"
        disabled={pending}
        onClick={() =>
          run(() => setAllyRequestStatus(id, "cancelled"), "Solicitud cancelada")
        }
      >
        Cancelar
      </Button>
    </div>
  );
}
