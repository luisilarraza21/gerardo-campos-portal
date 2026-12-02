"use client";

import { useState, useTransition } from "react";
import { PACKAGE_ITEMS } from "@/lib/allies/config";
import { requestAllyPackage } from "./actions";

const field =
  "w-full border-2 border-gce-canvas/25 bg-gce-structure px-4 py-3 text-sm text-bone placeholder:text-bone/40 focus:border-gce-accent focus:outline-none";

export function PackageForm({ token }: { token: string }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="border-2 border-gce-accent bg-gce-structure-soft p-6 gce-badge">
        <div className="eyebrow text-gce-accent">Solicitud recibida</div>
        <p className="mt-2 text-bone/80">
          Registramos tu solicitud de paquete gráfico. El estudio la gestionará
          y coordinará el envío contigo.
        </p>
      </div>
    );
  }

  return (
    <form
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const res = await requestAllyPackage(token, formData);
          if (res.error) setError(res.error);
          else setSent(true);
        });
      }}
      className="space-y-5"
    >
      <fieldset className="space-y-3">
        <legend className="eyebrow mb-2 text-bone/60">¿Qué necesitas?</legend>
        {PACKAGE_ITEMS.map((item) => (
          <label
            key={item.value}
            className="flex cursor-pointer items-center gap-3 border-2 border-gce-canvas/25 px-4 py-3 text-sm text-bone has-[:checked]:border-gce-accent"
          >
            <input
              type="checkbox"
              name="items"
              value={item.value}
              className="h-4 w-4 accent-[#00B2A9]"
            />
            {item.label}
          </label>
        ))}
      </fieldset>

      <div className="space-y-2">
        <label htmlFor="shipping_address" className="eyebrow text-bone/60">
          Dirección de envío
        </label>
        <textarea
          id="shipping_address"
          name="shipping_address"
          required
          rows={3}
          maxLength={400}
          placeholder="Ciudad, zona, calle, referencia…"
          className={field}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="contact_phone" className="eyebrow text-bone/60">
            Teléfono de contacto
          </label>
          <input
            id="contact_phone"
            name="contact_phone"
            type="tel"
            maxLength={40}
            className={field}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="notes" className="eyebrow text-bone/60">
            Notas (opcional)
          </label>
          <input id="notes" name="notes" maxLength={600} className={field} />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-gce-accent">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas disabled:opacity-60 gce-badge"
      >
        {isPending ? "Enviando…" : "Solicitar paquete gráfico"}
      </button>
    </form>
  );
}
