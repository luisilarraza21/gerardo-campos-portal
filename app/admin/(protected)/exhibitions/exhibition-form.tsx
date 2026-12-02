"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type ExhibitionFormValues = {
  title?: string;
  venue?: string | null;
  city?: string | null;
  country?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  description_es?: string | null;
  description_en?: string | null;
  image_url?: string | null;
  type?: "exhibition" | "press" | "collaboration";
  external_url?: string | null;
  display_order?: number;
};

export function ExhibitionForm({
  initialValues,
  action,
  submitLabel,
}: {
  initialValues?: ExhibitionFormValues;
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
      className="space-y-5"
    >
      <div className="space-y-1.5">
        <Label htmlFor="title">Título</Label>
        <Input
          id="title"
          name="title"
          required
          defaultValue={initialValues?.title}
          placeholder="Wynwood Art Walk 2024"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="type">Tipo</Label>
          <select
            id="type"
            name="type"
            defaultValue={initialValues?.type ?? "exhibition"}
            className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
          >
            <option value="exhibition">Exhibición</option>
            <option value="press">Prensa</option>
            <option value="collaboration">Colaboración</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="venue">Lugar / Medio</Label>
          <Input
            id="venue"
            name="venue"
            defaultValue={initialValues?.venue ?? ""}
            placeholder="Wynwood Walls"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="display_order">Orden</Label>
          <Input
            id="display_order"
            name="display_order"
            type="number"
            min={0}
            defaultValue={initialValues?.display_order ?? 0}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="city">Ciudad</Label>
          <Input
            id="city"
            name="city"
            defaultValue={initialValues?.city ?? ""}
            placeholder="Miami"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="country">País</Label>
          <Input
            id="country"
            name="country"
            defaultValue={initialValues?.country ?? ""}
            placeholder="USA"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="start_date">Fecha inicio</Label>
          <Input
            id="start_date"
            name="start_date"
            type="date"
            defaultValue={initialValues?.start_date ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end_date">Fecha fin</Label>
          <Input
            id="end_date"
            name="end_date"
            type="date"
            defaultValue={initialValues?.end_date ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="description_es">Descripción (español)</Label>
          <Textarea
            id="description_es"
            name="description_es"
            rows={3}
            defaultValue={initialValues?.description_es ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="description_en">Descripción (inglés)</Label>
          <Textarea
            id="description_en"
            name="description_en"
            rows={3}
            defaultValue={initialValues?.description_en ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="image_url">URL imagen</Label>
          <Input
            id="image_url"
            name="image_url"
            type="url"
            defaultValue={initialValues?.image_url ?? ""}
            placeholder="https://..."
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="external_url">URL externa (artículo, video...)</Label>
          <Input
            id="external_url"
            name="external_url"
            type="url"
            defaultValue={initialValues?.external_url ?? ""}
            placeholder="https://..."
          />
        </div>
      </div>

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
          {isPending ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
