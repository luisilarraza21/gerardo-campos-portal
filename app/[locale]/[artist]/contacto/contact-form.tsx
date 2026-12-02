"use client";

import { useState, useTransition } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { submitInquiry } from "./actions";

export function ContactForm({
  artistSlug,
  piece,
  defaultMessage,
}: {
  artistSlug: string;
  /** Título de la pieza consultada (?work=slug), para que el visitante la vea. */
  piece?: { label: string; title: string } | null;
  defaultMessage?: string;
}) {
  const t = useTranslations("contact");
  const searchParams = useSearchParams();
  const workSlug = searchParams.get("work");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-6 text-center">
        <p className="text-emerald-900">{t("success")}</p>
      </div>
    );
  }

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const res = await submitInquiry(formData);
          if (res?.error) setError(res.error);
          else setDone(true);
        });
      }}
      className="space-y-4"
    >
      <input type="hidden" name="artist_slug" value={artistSlug} />
      {workSlug && (
        <input type="hidden" name="work_slug" value={workSlug} />
      )}
      {piece && (
        <p className="border-2 border-gce-accent/50 bg-gce-accent/10 px-4 py-3 text-sm text-bone">
          <span className="block text-[10px] uppercase tracking-[0.18em] text-gce-accent">
            {piece.label}
          </span>
          {piece.title}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="name">{t("name")}</Label>
          <Input id="name" name="name" required autoComplete="name" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("email")}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="type">{t("type")}</Label>
        <select
          id="type"
          name="type"
          defaultValue={workSlug ? "collector" : "general"}
          className="h-11 w-full border-2 border-gce-concrete/30 bg-gce-structure-soft px-3 text-sm text-bone outline-none transition focus:border-gce-accent gce-badge"
        >
          {/* Cada option recibe color/bg explícitos: en muchos browsers
              el dropdown abierto hereda mal cuando el bg del select es oscuro
              y las opciones quedan en blanco-sobre-blanco. */}
          <option value="general" className="bg-gce-structure text-bone">
            {t("typeGeneral")}
          </option>
          <option value="collector" className="bg-gce-structure text-bone">
            {t("typeCollector")}
          </option>
          <option value="press" className="bg-gce-structure text-bone">
            {t("typePress")}
          </option>
          <option value="newsletter" className="bg-gce-structure text-bone">
            {t("typeNewsletter")}
          </option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="message">{t("message")}</Label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          defaultValue={defaultMessage}
        />
      </div>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <Button type="submit" disabled={isPending} size="lg">
        {isPending ? t("sending") : t("send")}
      </Button>
    </form>
  );
}
