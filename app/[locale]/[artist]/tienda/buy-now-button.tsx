"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { useCart, type CartItem } from "@/lib/public/cart";

/**
 * "Comprar ahora": agrega la obra al carrito si no está, y va directo
 * al checkout. Útil para obras únicas donde el carrito intermedio sobra.
 */
export function BuyNowButton({ item }: { item: CartItem }) {
  const t = useTranslations("work");
  const locale = useLocale();
  const router = useRouter();
  const { items, add } = useCart();
  const [isPending, startTransition] = useTransition();
  const alreadyIn = items.some((c) => c.workId === item.workId);

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        if (!alreadyIn) add(item);
        startTransition(() => {
          router.push(`/${locale}/${item.artistSlug}/tienda/checkout`);
        });
      }}
      className="rounded-md bg-gce-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-gce-accent disabled:opacity-50"
    >
      {t("buyNow")}
    </button>
  );
}
