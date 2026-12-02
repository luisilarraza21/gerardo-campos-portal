"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { updateProfile } from "./actions";

export type ProfileValues = {
  name: string;
  legal_name?: string | null;
  tagline_es?: string | null;
  tagline_en?: string | null;
  bio_es?: string | null;
  bio_en?: string | null;
  primary_color?: string | null;
  instagram?: string | null;
  email: string;
  signature_image_url?: string | null;
};

export function ProfileForm({ initialValues }: { initialValues: ProfileValues }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sigPreview, setSigPreview] = useState<string | null>(
    initialValues.signature_image_url ?? null,
  );

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          // Vercel corta cualquier petición > 4,5 MB (413) antes de llegar al servidor.
          const sig = formData.get("signature_file");
          if (sig instanceof File && sig.size > 4 * 1024 * 1024) {
            const msg = `La firma pesa ${(sig.size / 1048576).toFixed(1).replace(".", ",")} MB y el máximo es 4 MB. Usa una imagen más liviana (PNG/JPG recortado a la firma).`;
            setError(msg);
            toast.error(msg);
            return;
          }
          try {
            const res = await updateProfile(formData);
            if (res?.error) {
              setError(res.error);
              toast.error(res.error);
            } else {
              toast.success("Perfil actualizado");
              if (res?.signatureUrl) setSigPreview(res.signatureUrl);
            }
          } catch (err) {
            console.error("[profile-form] guardado falló", err);
            const msg = "No se pudo guardar (falló la conexión o el servidor). Vuelve a intentarlo.";
            setError(msg);
            toast.error(msg);
          }
        });
      }}
      className="space-y-5"
      encType="multipart/form-data"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">Nombre artístico</Label>
          <Input
            id="name"
            name="name"
            required
            defaultValue={initialValues.name}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="legal_name">Nombre legal (opcional)</Label>
          <Input
            id="legal_name"
            name="legal_name"
            defaultValue={initialValues.legal_name ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            defaultValue={initialValues.email}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="instagram">Instagram</Label>
          <Input
            id="instagram"
            name="instagram"
            placeholder="@usuario"
            defaultValue={initialValues.instagram ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="tagline_es">Tagline (español)</Label>
          <Input
            id="tagline_es"
            name="tagline_es"
            defaultValue={initialValues.tagline_es ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tagline_en">Tagline (inglés)</Label>
          <Input
            id="tagline_en"
            name="tagline_en"
            defaultValue={initialValues.tagline_en ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="bio_es">Bio (español)</Label>
          <Textarea
            id="bio_es"
            name="bio_es"
            rows={6}
            defaultValue={initialValues.bio_es ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="bio_en">Bio (inglés)</Label>
          <Textarea
            id="bio_en"
            name="bio_en"
            rows={6}
            defaultValue={initialValues.bio_en ?? ""}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="primary_color">Color de marca</Label>
          <div className="flex items-center gap-2">
            <input
              id="primary_color"
              name="primary_color"
              type="color"
              defaultValue={initialValues.primary_color ?? "#00B2A9"}
              className="h-9 w-12 cursor-pointer rounded border border-neutral-300 bg-white"
            />
            <span className="text-xs text-neutral-500">
              hex; se usa como accent en el sitio público
            </span>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="signature_file">Firma manuscrita</Label>
          <div className="flex items-start gap-3">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-neutral-200 bg-neutral-50">
              {sigPreview ? (
                <Image
                  src={sigPreview}
                  alt="firma"
                  fill
                  sizes="64px"
                  className="object-cover"
                  unoptimized={sigPreview.startsWith("blob:")}
                />
              ) : (
                <div className="grid h-full place-items-center text-[10px] text-neutral-400">
                  Sin firma
                </div>
              )}
            </div>
            <div className="flex-1 space-y-2">
              <input
                id="signature_file"
                name="signature_file"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => {
                  const f = e.currentTarget.files?.[0];
                  if (f) setSigPreview(URL.createObjectURL(f));
                }}
                className="block w-full text-xs"
              />
              <Input
                name="signature_image_url"
                type="url"
                placeholder="o pega una URL"
                defaultValue={initialValues.signature_image_url ?? ""}
                className="text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : "Guardar perfil"}
        </Button>
      </div>
    </form>
  );
}
