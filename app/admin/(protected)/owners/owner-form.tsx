"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type OwnerFormValues = {
  name?: string;
  email?: string | null;
  country?: string | null;
  is_anonymous?: boolean;
};

export function OwnerForm({
  initialValues,
  action,
  submitLabel,
}: {
  initialValues?: OwnerFormValues;
  action: (formData: FormData) => Promise<{ error?: string } | void>;
  submitLabel: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const res = await action(formData);
          if (res?.error) {
            setError(res.error);
            toast.error(res.error);
          }
        });
      }}
      className="space-y-4"
    >
      <div className="space-y-1.5">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          name="name"
          required
          defaultValue={initialValues?.name}
          placeholder="María Pérez"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email (opcional)</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={initialValues?.email ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="country">País (opcional)</Label>
          <Input
            id="country"
            name="country"
            defaultValue={initialValues?.country ?? ""}
            placeholder="Venezuela"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_anonymous"
          defaultChecked={initialValues?.is_anonymous ?? false}
          className="h-4 w-4 rounded border-neutral-300"
        />
        <span>Mantener anónimo en el certificado público</span>
      </label>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
