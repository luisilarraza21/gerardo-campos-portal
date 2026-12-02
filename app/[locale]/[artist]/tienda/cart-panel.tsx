"use client";

/**
 * Carrito de compra.
 * - Botón flotante fijo a la derecha (scrolls with viewport) — siempre visible
 *   sin tener que volver al hero.
 * - Click → drawer lateral con items, subtotal, checkout.
 * - Las thumbnails de las obras van siempre a color (sin filtro duotone).
 */
import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCart } from "@/lib/public/cart";
import { Link } from "@/lib/i18n/navigation";

/**
 * Thumbnail del carrito con fallback robusto. Si la URL guardada en
 * localStorage apunta a una imagen que ya no existe (p.ej. seed viejo),
 * onError dispara y mostramos el isotipo blanco en lugar de un frame roto.
 */
function CartThumb({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="relative h-20 w-20 shrink-0 overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge">
      {broken ? (
        <div className="flex h-full w-full items-center justify-center">
          <Image
            src="/brand/gerardo-campos/logo-isotype-white.png"
            alt=""
            width={48}
            height={48}
            className="h-10 w-10 opacity-40"
          />
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="80px"
          className="object-cover"
          onError={() => setBroken(true)}
        />
      )}
    </div>
  );
}

export function CartPanel({ artistSlug }: { artistSlug: string }) {
  const t = useTranslations("shop");
  const { items, remove, total } = useCart();
  const [open, setOpen] = useState(false);

  // Prevenir scroll del body cuando el drawer está abierto
  useEffect(() => {
    if (open) {
      const original = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = original;
      };
    }
  }, [open]);

  return (
    <>
      {/* BOTÓN FLOTANTE — fijo a la derecha, siempre visible al scroll */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("cartTitle")}
        className="group fixed right-4 top-1/2 z-40 flex h-14 w-14 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gce-accent bg-gce-structure text-bone shadow-2xl shadow-gce-accent/20 transition hover:bg-gce-accent hover:text-gce-structure sm:right-6 sm:h-16 sm:w-16"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
          aria-hidden
        >
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
        {items.length > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-gce-accent px-1.5 text-[10px] font-bold text-gce-structure ring-2 ring-gce-structure">
            {items.length}
          </span>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <aside
            className="absolute right-0 top-0 h-dvh w-full max-w-sm overflow-y-auto border-l-2 border-gce-accent/30 bg-gce-structure shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between border-b-2 border-gce-concrete/15 bg-gce-structure-soft p-5">
              <div>
                <div className="eyebrow text-gce-accent">
                  {items.length} {items.length === 1 ? "ítem" : "ítems"}
                </div>
                <h2 className="display mt-1 text-2xl text-bone">
                  {t("cartTitle")}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-full border border-gce-concrete/15 p-2 text-bone/65 transition hover:border-gce-accent hover:text-gce-accent"
                aria-label="close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 6l12 12M6 18L18 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </header>
            <div className="space-y-4 p-5">
              {items.length === 0 ? (
                <div className="py-10 text-center">
                  <Image
                    src="/brand/gerardo-campos/logo-isotype-white.png"
                    alt=""
                    width={80}
                    height={80}
                    className="mx-auto h-16 w-auto opacity-20"
                  />
                  <p className="mt-4 text-sm text-bone/65">{t("cartEmpty")}</p>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {items.map((i) => (
                      <li
                        key={i.workId}
                        className="flex items-start gap-3 border-b border-gce-concrete/15 pb-3"
                      >
                        {i.imageUrl && (
                          <CartThumb src={i.imageUrl} alt={i.title} />
                        )}
                        <div className="flex-1 text-sm">
                          <div className="display text-base text-bone">
                            {i.title}
                          </div>
                          <div className="mt-1 text-xs uppercase tracking-wider text-gce-accent">
                            USD {i.priceUsd}
                          </div>
                          <button
                            type="button"
                            onClick={() => remove(i.workId)}
                            className="mt-2 text-[10px] uppercase tracking-[0.18em] text-bone/55 hover:text-gce-accent"
                          >
                            {t("removeFromCart")} →
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center justify-between border-t-2 border-gce-concrete/15 pt-4">
                    <span className="eyebrow text-bone/65">{t("subtotal")}</span>
                    <span className="display text-2xl text-bone">
                      USD {total.toFixed(2)}
                    </span>
                  </div>
                  <Link
                    href={`/${artistSlug}/tienda/checkout`}
                    onClick={() => setOpen(false)}
                    className="block w-full bg-gce-accent px-4 py-3 text-center text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-bone gce-badge"
                  >
                    {t("checkout")} →
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
