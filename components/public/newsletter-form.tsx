"use client";

import { useState, useTransition } from "react";
import { useLocale } from "next-intl";

export function NewsletterForm({ artistSlug }: { artistSlug: string }) {
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const isEs = locale === "es";

  if (status === "ok") {
    return (
      <p className="text-xs text-emerald-700">
        {isEs ? "¡Gracias! Te avisamos cuando haya novedades." : "Thanks! We'll let you know."}
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!email) return;
        startTransition(async () => {
          try {
            const res = await fetch("/api/newsletter/subscribe", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                artist_slug: artistSlug,
                email,
                name: name || null,
                locale,
                source: "website",
              }),
            });
            setStatus(res.ok ? "ok" : "err");
          } catch {
            setStatus("err");
          }
        });
      }}
      className="flex flex-col gap-2 sm:flex-row"
    >
      <input
        type="text"
        name="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={isEs ? "Nombre (opcional)" : "Name (optional)"}
        autoComplete="name"
        className="flex-1 rounded-md border border-gce-concrete/15 bg-gce-structure-soft px-3 py-1.5 text-sm outline-none focus:border-gce-accent"
      />
      <input
        type="email"
        name="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="tu@email.com"
        autoComplete="email"
        className="flex-1 rounded-md border border-gce-concrete/15 bg-gce-structure-soft px-3 py-1.5 text-sm outline-none focus:border-gce-accent"
      />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-md bg-gce-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-gce-accent disabled:opacity-50"
      >
        {isPending
          ? isEs
            ? "Enviando..."
            : "Sending..."
          : isEs
            ? "Suscribirme"
            : "Subscribe"}
      </button>
      {status === "err" && (
        <p className="basis-full text-xs text-red-600">
          {isEs ? "Algo falló, intenta de nuevo." : "Something went wrong."}
        </p>
      )}
    </form>
  );
}
