"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useCart, type CartItem } from "@/lib/public/cart";

export function AddToCartButton({ item }: { item: CartItem }) {
  const t = useTranslations("work");
  const { items, add } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const isInCart = items.some((c) => c.workId === item.workId);

  return (
    <button
      type="button"
      disabled={isInCart}
      onClick={() => {
        add(item);
        setJustAdded(true);
        setTimeout(() => setJustAdded(false), 1500);
      }}
      className="rounded-md border border-gce-canvas px-3 py-1 text-xs font-medium hover:bg-gce-accent hover:text-white disabled:opacity-50"
    >
      {isInCart || justAdded ? "✓" : t("addToCart")}
    </button>
  );
}
