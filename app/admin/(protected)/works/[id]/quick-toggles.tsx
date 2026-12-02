"use client";

import { useTransition, useState } from "react";
import { toast } from "sonner";

export function QuickToggles({
  isPublished,
  isForSale,
  togglePublishedAction,
  toggleForSaleAction,
}: {
  isPublished: boolean;
  isForSale: boolean;
  togglePublishedAction: () => Promise<{ error?: string; is_published?: boolean } | void>;
  toggleForSaleAction: () => Promise<{ error?: string; is_for_sale?: boolean } | void>;
}) {
  const [isPending, startTransition] = useTransition();
  const [pub, setPub] = useState(isPublished);
  const [sale, setSale] = useState(isForSale);

  return (
    <div className="flex flex-wrap gap-2 text-xs">
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await togglePublishedAction();
            if (res?.error) toast.error(res.error);
            else if (typeof res?.is_published === "boolean") {
              setPub(res.is_published);
              toast.success(res.is_published ? "Publicada" : "Despublicada");
            }
          })
        }
        className={`rounded-full px-3 py-1 ${
          pub
            ? "bg-emerald-100 text-emerald-900"
            : "bg-neutral-200 text-neutral-600"
        }`}
      >
        {pub ? "✓ Publicada" : "Borrador"}
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await toggleForSaleAction();
            if (res?.error) toast.error(res.error);
            else if (typeof res?.is_for_sale === "boolean") {
              setSale(res.is_for_sale);
              toast.success(res.is_for_sale ? "En tienda" : "Sacada de tienda");
            }
          })
        }
        className={`rounded-full px-3 py-1 ${
          sale
            ? "bg-amber-100 text-amber-900"
            : "bg-neutral-200 text-neutral-600"
        }`}
      >
        {sale ? "✓ En tienda" : "Fuera de tienda"}
      </button>
    </div>
  );
}
