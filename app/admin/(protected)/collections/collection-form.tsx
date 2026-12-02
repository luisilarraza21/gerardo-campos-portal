"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type CollectionFormValues = {
  name_es?: string;
  name_en?: string;
  slug?: string;
  description_es?: string | null;
  description_en?: string | null;
  cover_image_url?: string | null;
  display_order?: number;
  is_published?: boolean;
};

export function CollectionForm({
  initialValues,
  action,
  submitLabel,
}: {
  initialValues?: CollectionFormValues;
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
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name_es">Nombre (español)</Label>
          <Input
            id="name_es"
            name="name_es"
            required
            defaultValue={initialValues?.name_es}
            placeholder="Penguin Endless Love"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="name_en">Nombre (inglés)</Label>
          <Input
            id="name_en"
            name="name_en"
            required
            defaultValue={initialValues?.name_en}
            placeholder="Penguin Endless Love"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="slug">
          Slug{" "}
          <span className="text-xs text-neutral-400">
            (opcional — se genera del nombre español)
          </span>
        </Label>
        <Input
          id="slug"
          name="slug"
          defaultValue={initialValues?.slug}
          placeholder="penguin-endless-love"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="description_es">Descripción (español)</Label>
          <Textarea
            id="description_es"
            name="description_es"
            rows={4}
            defaultValue={initialValues?.description_es ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="description_en">Descripción (inglés)</Label>
          <Textarea
            id="description_en"
            name="description_en"
            rows={4}
            defaultValue={initialValues?.description_en ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="cover_image_url">
            URL imagen de portada{" "}
            <span className="text-xs text-neutral-400">(opcional)</span>
          </Label>
          <Input
            id="cover_image_url"
            name="cover_image_url"
            type="url"
            defaultValue={initialValues?.cover_image_url ?? ""}
            placeholder="https://..."
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="display_order">Orden de aparición</Label>
          <Input
            id="display_order"
            name="display_order"
            type="number"
            min={0}
            defaultValue={initialValues?.display_order ?? 0}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={initialValues?.is_published ?? true}
          className="h-4 w-4 rounded border-neutral-300"
        />
        <span>Publicada en el sitio público</span>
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
          {isPending ? "Guardando..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
