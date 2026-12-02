"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { setCollectionCover } from "../collections/actions";
import { slugify } from "@/lib/utils/slug";
import {
  COMPRESSION_LEVELS,
  MAX_REQUEST_BYTES,
  compressImage,
  formatMB,
  type CompressionLevel,
} from "@/lib/admin/compress-image";

const DRAFT_TTL_MS = 48 * 60 * 60 * 1000;
const FILE_FIELDS = new Set(["primary_image", "additional_images_new"]);

/** Copia el FormData reduciendo las fotos con el nivel de compresión dado. */
async function shrinkFiles(formData: FormData, level: CompressionLevel): Promise<FormData> {
  const out = new FormData();
  for (const [key, value] of formData.entries()) {
    if (value instanceof File && FILE_FIELDS.has(key) && value.size > 0) {
      out.append(key, await compressImage(value, level));
    } else {
      out.append(key, value);
    }
  }
  return out;
}

const filesBytes = (fd: FormData) => {
  let total = 0;
  for (const value of fd.values()) if (value instanceof File) total += value.size;
  return total;
};

/** Reduce las fotos con el primer nivel que haga caber la petición (o el último, si ninguno). */
async function shrinkToFit(formData: FormData): Promise<{ fd: FormData; total: number }> {
  let last = { fd: formData, total: filesBytes(formData) };
  for (const level of COMPRESSION_LEVELS) {
    const fd = await shrinkFiles(formData, level);
    last = { fd, total: filesBytes(fd) };
    if (last.total <= MAX_REQUEST_BYTES) break;
  }
  return last;
}

const isRedirectError = (e: unknown) =>
  typeof (e as { digest?: unknown })?.digest === "string" &&
  (e as { digest: string }).digest.startsWith("NEXT_REDIRECT");

export type WorkFormValues = {
  title_es?: string;
  title_en?: string | null;
  slug?: string;
  year?: number;
  technique?: string | null;
  width_cm?: number | null;
  height_cm?: number | null;
  depth_cm?: number | null;
  edition_number?: number;
  edition_total?: number;
  collection_id?: string | null;
  description_es?: string | null;
  description_en?: string | null;
  inspiration?: string | null;
  status?: "available" | "sold" | "reserved" | "private";
  price_usd?: number | null;
  is_published?: boolean;
  primary_image_url?: string | null;
  additional_images?: string[];
};

type CollectionOption = { id: string; name_es: string };

export function WorkForm({
  initialValues,
  collections,
  action,
  submitLabel,
  isCertified = false,
}: {
  initialValues?: WorkFormValues;
  collections: CollectionOption[];
  action: (formData: FormData) => Promise<{ error?: string } | void>;
  submitLabel: string;
  /** Mientras no esté certificada, el slug sigue al título automáticamente
   * (se recalcula server-side al guardar). Una vez certificada se congela
   * — el link ya puede estar en un QR o chip NFC — y solo se edita a mano. */
  isCertified?: boolean;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const submittedRef = useRef(false);
  const failedRef = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Borrador local solo para obras nuevas (las existentes ya viven en la base).
  const draftKey = initialValues ? null : "gce-work-draft:new";
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [titleEs, setTitleEs] = useState(initialValues?.title_es ?? "");
  const [preview, setPreview] = useState<string | null>(
    initialValues?.primary_image_url ?? null,
  );
  const [keepImages, setKeepImages] = useState<string[]>(
    initialValues?.additional_images ?? [],
  );
  const [newImagesPreviews, setNewImagesPreviews] = useState<string[]>([]);

  const [coverTarget, setCoverTarget] = useState(
    initialValues?.collection_id ?? "",
  );
  const [isSavingCover, startCoverTransition] = useTransition();

  const savedPrimaryImageUrl = initialValues?.primary_image_url ?? null;

  // Restaura el borrador (solo texto; las fotos no se pueden guardar en el navegador).
  useEffect(() => {
    const form = formRef.current;
    if (!draftKey || !form) return;
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const draft = JSON.parse(raw) as { at: number; v: Record<string, string> };
      if (Date.now() - draft.at > DRAFT_TTL_MS) {
        localStorage.removeItem(draftKey);
        return;
      }
      for (const el of Array.from(form.elements)) {
        if (
          !(
            el instanceof HTMLInputElement ||
            el instanceof HTMLTextAreaElement ||
            el instanceof HTMLSelectElement
          ) ||
          !el.name ||
          !(el.name in draft.v)
        ) {
          continue;
        }
        if (el instanceof HTMLInputElement && el.type === "checkbox") {
          if (el.checked !== (draft.v[el.name] === "on")) el.click();
          continue;
        }
        const proto =
          el instanceof HTMLTextAreaElement
            ? HTMLTextAreaElement.prototype
            : el instanceof HTMLSelectElement
              ? HTMLSelectElement.prototype
              : HTMLInputElement.prototype;
        // Setter nativo + evento: así también se entera React en los campos controlados.
        Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, draft.v[el.name]);
        el.dispatchEvent(
          new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }),
        );
      }
      toast.info("Recuperamos tu borrador de la obra (las fotos hay que volver a elegirlas).", {
        action: {
          label: "Descartar",
          onClick: () => {
            localStorage.removeItem(draftKey);
            window.location.reload();
          },
        },
      });
    } catch {}
  }, [draftKey]);

  // Si el formulario se cierra tras guardar bien, el borrador ya no sirve.
  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      if (draftKey && submittedRef.current && !failedRef.current) {
        try {
          localStorage.removeItem(draftKey);
        } catch {}
      }
    };
  }, [draftKey]);

  const saveDraftSoon = () => {
    if (!draftKey) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const form = formRef.current;
      if (!form) return;
      const v: Record<string, string> = {};
      for (const el of Array.from(form.elements)) {
        if (
          !(
            el instanceof HTMLInputElement ||
            el instanceof HTMLTextAreaElement ||
            el instanceof HTMLSelectElement
          ) ||
          !el.name ||
          el.type === "file" ||
          el.type === "hidden"
        ) {
          continue;
        }
        v[el.name] =
          el instanceof HTMLInputElement && el.type === "checkbox"
            ? el.checked
              ? "on"
              : ""
            : el.value;
      }
      try {
        // Solo si hay algo escrito (un select o el checkbox solos no cuentan).
        if (v.title_es || v.description_es || v.technique || v.inspiration) {
          localStorage.setItem(draftKey, JSON.stringify({ at: Date.now(), v }));
        }
      } catch {}
    }, 500);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    // onSubmit en vez de <form action={fn}>: con action, React 19 VACÍA los
    // campos al terminar la función (que vuelve al instante porque el guardado
    // corre en un startTransition aparte), y un error de validación borraba
    // todo lo que el usuario había escrito.
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setError(null);
    submittedRef.current = true;
    failedRef.current = false;
    const fail = (msg: string) => {
      failedRef.current = true;
      setError(msg);
      toast.error(msg);
    };
    startTransition(async () => {
      try {
        const { fd, total } = await shrinkToFit(formData);
        if (total > MAX_REQUEST_BYTES) {
          fail(
            `Las fotos pesan ${formatMB(total)} juntas y el máximo por guardado es ${formatMB(MAX_REQUEST_BYTES)}. Guarda la obra con la foto principal y agrega el resto de la galería editándola después. Lo que escribiste sigue aquí.`,
          );
          return;
        }
        const res = await action(fd);
        if (res?.error) fail(res.error);
      } catch (err) {
        if (isRedirectError(err)) throw err;
        console.error("[work-form] guardado falló", err);
        const detail = err instanceof Error ? err.message.slice(0, 160) : String(err).slice(0, 160);
        fail(
          `No se pudo guardar (falló la conexión o el servidor). Lo que escribiste sigue aquí: vuelve a intentarlo. Detalle técnico: ${detail}`,
        );
      }
    });
  };

  const handleUseCover = () => {
    if (!savedPrimaryImageUrl || !coverTarget) return;
    startCoverTransition(async () => {
      const res = await setCollectionCover(coverTarget, savedPrimaryImageUrl);
      if (res?.error) toast.error(res.error);
      else toast.success("Portada de colección actualizada");
    });
  };

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      onInput={saveDraftSoon}
      onChange={saveDraftSoon}
      className="space-y-6"
      encType="multipart/form-data"
    >
      <section className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Imagen principal */}
        <div className="space-y-2">
          <Label>Imagen principal</Label>
          <div className="relative aspect-square overflow-hidden rounded-md border border-neutral-200 bg-neutral-50">
            {preview ? (
              <Image
                src={preview}
                alt="Vista previa"
                fill
                sizes="260px"
                className="object-cover"
                unoptimized={preview.startsWith("blob:")}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-neutral-400">
                Sin imagen
              </div>
            )}
          </div>
          <input
            type="file"
            name="primary_image"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => {
              const f = e.currentTarget.files?.[0];
              if (f) setPreview(URL.createObjectURL(f));
            }}
            className="block w-full text-xs"
          />
          <input
            type="hidden"
            name="primary_image_url"
            defaultValue={initialValues?.primary_image_url ?? ""}
          />
          <p className="text-[10px] text-neutral-400">
            JPG, PNG, WebP o AVIF. Se reducen solas a ≤ 2000 px antes de subir.
          </p>

          {savedPrimaryImageUrl && collections.length > 0 && (
            <div className="space-y-1.5 rounded-md border border-neutral-200 bg-neutral-50/60 p-3">
              <Label className="text-xs">Usar como portada de colección</Label>
              <select
                value={coverTarget}
                onChange={(e) => setCoverTarget(e.target.value)}
                className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
              >
                <option value="">Elige una colección…</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_es}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={!coverTarget || isSavingCover}
                onClick={handleUseCover}
              >
                {isSavingCover ? "Guardando…" : "Usar esta imagen como portada"}
              </Button>
            </div>
          )}
        </div>

        {/* Resto del form */}
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="title_es">Título (español)</Label>
              <Input
                id="title_es"
                name="title_es"
                required
                value={titleEs}
                onChange={(e) => setTitleEs(e.currentTarget.value)}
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
              <Label htmlFor="year">Año</Label>
              <Input
                id="year"
                name="year"
                type="number"
                min={1900}
                max={2100}
                required
                defaultValue={initialValues?.year ?? new Date().getFullYear()}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="technique">Técnica</Label>
              <Input
                id="technique"
                name="technique"
                defaultValue={initialValues?.technique ?? ""}
                placeholder="Acrílico sobre lienzo"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="collection_id">Colección</Label>
              <select
                id="collection_id"
                name="collection_id"
                defaultValue={initialValues?.collection_id ?? ""}
                className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
              >
                <option value="">Sin colección</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name_es}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="width_cm">Ancho (cm)</Label>
              <Input
                id="width_cm"
                name="width_cm"
                type="number"
                step="0.1"
                min={0}
                defaultValue={initialValues?.width_cm ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="height_cm">Alto (cm)</Label>
              <Input
                id="height_cm"
                name="height_cm"
                type="number"
                step="0.1"
                min={0}
                defaultValue={initialValues?.height_cm ?? ""}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="depth_cm">Profundidad (cm)</Label>
              <Input
                id="depth_cm"
                name="depth_cm"
                type="number"
                step="0.1"
                min={0}
                defaultValue={initialValues?.depth_cm ?? ""}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label htmlFor="edition_number">Edición Nº</Label>
              <Input
                id="edition_number"
                name="edition_number"
                type="number"
                min={1}
                defaultValue={initialValues?.edition_number ?? 1}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edition_total">de</Label>
              <Input
                id="edition_total"
                name="edition_total"
                type="number"
                min={1}
                defaultValue={initialValues?.edition_total ?? 1}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Estado</Label>
              <select
                id="status"
                name="status"
                defaultValue={initialValues?.status ?? "available"}
                className="h-9 w-full rounded-md border border-neutral-300 bg-white px-2 text-sm"
              >
                <option value="available">Disponible</option>
                <option value="sold">Vendida</option>
                <option value="reserved">Reservada</option>
                <option value="private">Privada</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="price_usd">Precio USD</Label>
              <Input
                id="price_usd"
                name="price_usd"
                type="number"
                step="0.01"
                min={0}
                defaultValue={initialValues?.price_usd ?? ""}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="slug">Slug (URL del certificado)</Label>
            {isCertified ? (
              <>
                <Input id="slug" name="slug" defaultValue={initialValues?.slug} />
                <p className="text-[10px] text-amber-600">
                  ⚠️ Obra certificada — si cambias esto, cualquier QR, link o
                  chip NFC ya distribuido con la URL anterior deja de servir.
                </p>
              </>
            ) : (
              <>
                <Input
                  id="slug-preview"
                  value={slugify(titleEs) || "(escribe el título primero)"}
                  disabled
                  className="text-neutral-500"
                />
                <p className="text-[10px] text-neutral-400">
                  Se genera automático del título mientras la obra no esté
                  certificada — no hace falta tocarlo.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Galería de imágenes adicionales */}
      <section className="space-y-3 rounded-md border border-neutral-200 bg-neutral-50/40 p-4">
        <div className="flex items-center justify-between">
          <Label>Galería (imágenes adicionales)</Label>
          <span className="text-[10px] text-neutral-400">
            Opcional · JPG/PNG/WebP/AVIF · máx 10 MB c/u
          </span>
        </div>

        {/* Imágenes existentes con opción de quitar */}
        {keepImages.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
            {keepImages.map((url) => (
              <div
                key={url}
                className="relative aspect-square overflow-hidden rounded-md border border-neutral-200 bg-white"
              >
                <Image
                  src={url}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setKeepImages((cur) => cur.filter((u) => u !== url))
                  }
                  className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/90 text-xs text-red-600 shadow"
                  aria-label="Quitar"
                  title="Quitar"
                >
                  ×
                </button>
                <input
                  type="hidden"
                  name="additional_images_keep"
                  value={url}
                />
              </div>
            ))}
          </div>
        )}

        {/* Previews de archivos nuevos */}
        {newImagesPreviews.length > 0 && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
            {newImagesPreviews.map((src, i) => (
              <div
                key={i}
                className="relative aspect-square overflow-hidden rounded-md border border-emerald-200 bg-emerald-50"
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                  unoptimized
                />
                <span className="absolute right-1 top-1 rounded-full bg-emerald-100 px-1.5 text-[10px] text-emerald-900">
                  nueva
                </span>
              </div>
            ))}
          </div>
        )}

        <input
          type="file"
          name="additional_images_new"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(e) => {
            const files = Array.from(e.currentTarget.files ?? []);
            setNewImagesPreviews(files.map((f) => URL.createObjectURL(f)));
          }}
          className="block w-full text-xs"
        />
      </section>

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

      <div className="space-y-1.5">
        <Label htmlFor="inspiration">
          Inspiración{" "}
          <span className="text-xs text-neutral-400">
            (texto interno o para certificado)
          </span>
        </Label>
        <Textarea
          id="inspiration"
          name="inspiration"
          rows={3}
          defaultValue={initialValues?.inspiration ?? ""}
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_published"
          defaultChecked={initialValues?.is_published ?? false}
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
