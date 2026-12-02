"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export type EventFormValues = {
  title_es?: string;
  title_en?: string | null;
  slug?: string;
  event_type?: "workshop" | "opening" | "talk" | "exhibition";
  description_es?: string | null;
  description_en?: string | null;
  cover_image_url?: string | null;
  starts_at?: string;
  ends_at?: string | null;
  duration_minutes?: number | null;
  venue?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  max_capacity?: number;
  price_usd?: number;
  requires_payment?: boolean;
  what_to_bring?: string | null;
  what_includes?: string | null;
  confirmation_email_subject?: string | null;
  confirmation_email_body?: string | null;
  post_event_email_enabled?: boolean;
  post_event_email_subject?: string | null;
  post_event_email_body?: string | null;
  post_event_coupon_code?: string | null;
  post_event_coupon_discount?: string | null;
  is_published?: boolean;
};

function toLocalInput(iso: string | undefined): string {
  if (!iso) return "";
  // ISO -> local "YYYY-MM-DDTHH:mm"
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

export function EventForm({
  initialValues,
  action,
  submitLabel,
}: {
  initialValues?: EventFormValues;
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
      className="space-y-6"
    >
      {/* Datos básicos */}
      <section className="space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-neutral-500">
          Datos básicos
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="title_es">Título (español)</Label>
            <Input
              id="title_es"
              name="title_es"
              required
              defaultValue={initialValues?.title_es}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="title_en">Título (inglés)</Label>
            <Input
              id="title_en"
              name="title_en"
              defaultValue={initialValues?.title_en ?? ""}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="event_type">Tipo</Label>
            <select
              id="event_type"
              name="event_type"
              defaultValue={initialValues?.event_type ?? "workshop"}
              className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
            >
              <option value="workshop">Taller</option>
              <option value="opening">Inauguración</option>
              <option value="talk">Charla</option>
              <option value="exhibition">Exhibición</option>
            </select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="slug">
              Slug{" "}
              <span className="text-xs text-neutral-400">
                (opcional — se genera del título)
              </span>
            </Label>
            <Input
              id="slug"
              name="slug"
              defaultValue={initialValues?.slug}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cover_image_url">URL imagen de portada</Label>
          <Input
            id="cover_image_url"
            name="cover_image_url"
            type="url"
            defaultValue={initialValues?.cover_image_url ?? ""}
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
      </section>

      {/* Cuándo y dónde */}
      <section className="space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-neutral-500">
          Cuándo y dónde
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="starts_at">Inicio</Label>
            <Input
              id="starts_at"
              name="starts_at"
              type="datetime-local"
              required
              defaultValue={toLocalInput(initialValues?.starts_at)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ends_at">Fin (opcional)</Label>
            <Input
              id="ends_at"
              name="ends_at"
              type="datetime-local"
              defaultValue={toLocalInput(initialValues?.ends_at ?? undefined)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="duration_minutes">Duración (min)</Label>
            <Input
              id="duration_minutes"
              name="duration_minutes"
              type="number"
              min={0}
              defaultValue={initialValues?.duration_minutes ?? ""}
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="venue">Lugar</Label>
            <Input
              id="venue"
              name="venue"
              defaultValue={initialValues?.venue ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="address">Dirección</Label>
            <Input
              id="address"
              name="address"
              defaultValue={initialValues?.address ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="city">Ciudad</Label>
            <Input
              id="city"
              name="city"
              defaultValue={initialValues?.city ?? "Caracas"}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="country">País</Label>
            <Input
              id="country"
              name="country"
              defaultValue={initialValues?.country ?? "Venezuela"}
            />
          </div>
        </div>
      </section>

      {/* Cupos y precio */}
      <section className="space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-neutral-500">
          Cupos y precio
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="max_capacity">Cupo máximo</Label>
            <Input
              id="max_capacity"
              name="max_capacity"
              type="number"
              min={1}
              required
              defaultValue={initialValues?.max_capacity ?? 20}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="price_usd">Precio USD</Label>
            <Input
              id="price_usd"
              name="price_usd"
              type="number"
              step="0.01"
              min={0}
              defaultValue={initialValues?.price_usd ?? 0}
            />
          </div>
          <label className="flex items-center gap-2 self-end pb-1 text-sm">
            <input
              type="checkbox"
              name="requires_payment"
              defaultChecked={initialValues?.requires_payment ?? false}
              className="h-4 w-4 rounded border-neutral-300"
            />
            Requiere pago
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="what_includes">Qué incluye</Label>
            <Textarea
              id="what_includes"
              name="what_includes"
              rows={3}
              defaultValue={initialValues?.what_includes ?? ""}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="what_to_bring">Qué traer</Label>
            <Textarea
              id="what_to_bring"
              name="what_to_bring"
              rows={3}
              defaultValue={initialValues?.what_to_bring ?? ""}
            />
          </div>
        </div>
      </section>

      {/* Emails */}
      <section className="space-y-4">
        <h3 className="text-xs uppercase tracking-wider text-neutral-500">
          Emails configurables
        </h3>
        <details className="rounded-md border border-neutral-200 p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Email de confirmación (overrides — opcional)
          </summary>
          <div className="mt-3 space-y-3">
            <Input
              name="confirmation_email_subject"
              placeholder="Asunto custom"
              defaultValue={initialValues?.confirmation_email_subject ?? ""}
            />
            <Textarea
              name="confirmation_email_body"
              placeholder="Cuerpo custom (texto plano)"
              rows={3}
              defaultValue={initialValues?.confirmation_email_body ?? ""}
            />
          </div>
        </details>
        <details className="rounded-md border border-neutral-200 p-3">
          <summary className="cursor-pointer text-sm font-medium">
            Email post-evento (con cupón opcional)
          </summary>
          <div className="mt-3 space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="post_event_email_enabled"
                defaultChecked={initialValues?.post_event_email_enabled ?? true}
                className="h-4 w-4 rounded border-neutral-300"
              />
              Enviar email post-evento automáticamente
            </label>
            <Input
              name="post_event_email_subject"
              placeholder="Asunto"
              defaultValue={initialValues?.post_event_email_subject ?? ""}
            />
            <Textarea
              name="post_event_email_body"
              placeholder="Cuerpo"
              rows={3}
              defaultValue={initialValues?.post_event_email_body ?? ""}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                name="post_event_coupon_code"
                placeholder="Código de cupón (ej GERA10)"
                defaultValue={initialValues?.post_event_coupon_code ?? ""}
              />
              <Input
                name="post_event_coupon_discount"
                placeholder="Descripción del descuento"
                defaultValue={initialValues?.post_event_coupon_discount ?? ""}
              />
            </div>
          </div>
        </details>
      </section>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={initialValues?.is_published ?? false}
          className="h-4 w-4 rounded border-neutral-300"
        />
        Publicado en el sitio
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
