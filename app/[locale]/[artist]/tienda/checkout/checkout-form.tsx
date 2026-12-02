"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/public/cart";
import { Link } from "@/lib/i18n/navigation";
import { submitCheckout } from "./actions";
import { PAY_METHODS, type PayMethod } from "@/lib/payments/instructions";

export function CheckoutForm({ artistSlug }: { artistSlug: string }) {
  const t = useTranslations("shop");
  const tErr = useTranslations("errors");
  const { items, total, clear } = useCart();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState<PayMethod>("pago_movil");

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-gce-concrete/15 bg-gce-structure-soft p-6 text-center">
        <p className="text-sm text-bone/65">{t("cartEmpty")}</p>
        <Link
          href={`/${artistSlug}/tienda`}
          className="mt-3 inline-block text-sm underline"
        >
          ← {t("title")}
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        const fd = new FormData(e.currentTarget);
        startTransition(async () => {
          const res = await submitCheckout({
            artistSlug,
            buyerName: String(fd.get("buyer_name") ?? "").trim(),
            buyerEmail: String(fd.get("buyer_email") ?? "").trim(),
            buyerPhone: String(fd.get("buyer_phone") ?? "").trim(),
            buyerId: String(fd.get("buyer_id") ?? "").trim(),
            buyerCountry: String(fd.get("buyer_country") ?? "").trim(),
            shippingLine: String(fd.get("shipping_line") ?? "").trim(),
            shippingCity: String(fd.get("shipping_city") ?? "").trim(),
            shippingZip: String(fd.get("shipping_zip") ?? "").trim(),
            paymentMethod: payMethod,
            notes: String(fd.get("order_notes") ?? "").trim(),
            acceptTerms: fd.get("accept_terms") === "on",
            items: items.map((i) => ({
              workId: i.workId,
              title: i.title,
              priceUsd: i.priceUsd,
            })),
          });
          if (res?.error) {
            setError(res.error);
            return;
          }
          clear();
          const ref = res.orderRef ? `&order=${res.orderRef}` : "";
          router.push(`/${artistSlug}/tienda/gracias?m=${payMethod}${ref}`);
        });
      }}
      className="grid gap-8 lg:grid-cols-[1.4fr_1fr]"
    >
      {/* Datos */}
      <div className="space-y-6">
        <fieldset className="space-y-3">
          <legend className="text-xs uppercase tracking-wider text-bone/65">
            Datos del comprador
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="buyer_name">{t("buyer.name")}</Label>
              <Input id="buyer_name" name="buyer_name" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="buyer_email">{t("buyer.email")}</Label>
              <Input
                id="buyer_email"
                name="buyer_email"
                type="email"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="buyer_phone">{t("buyer.phone")}</Label>
              <Input id="buyer_phone" name="buyer_phone" type="tel" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="buyer_id">Cédula / ID</Label>
              <Input id="buyer_id" name="buyer_id" placeholder="V-12345678" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="buyer_country">{t("buyer.country")}</Label>
              <Input id="buyer_country" name="buyer_country" />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-xs uppercase tracking-wider text-bone/65">
            Envío
          </legend>
          <div className="space-y-1.5">
            <Label htmlFor="shipping_line">{t("buyer.addressLine")}</Label>
            <Input id="shipping_line" name="shipping_line" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="shipping_city">{t("buyer.addressCity")}</Label>
              <Input id="shipping_city" name="shipping_city" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="shipping_zip">{t("buyer.addressZip")}</Label>
              <Input id="shipping_zip" name="shipping_zip" />
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="text-xs uppercase tracking-wider text-bone/65">
            Método de pago
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {PAY_METHODS.map((m) => {
              const active = payMethod === m.id;
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPayMethod(m.id)}
                  className={`flex flex-col items-start rounded-md border-2 p-3 text-left transition ${
                    active
                      ? "border-gce-accent bg-gce-accent/10"
                      : "border-gce-concrete/15 hover:border-gce-concrete/40"
                  }`}
                >
                  <span className="text-sm font-medium text-bone">{m.label}</span>
                  <span className="text-xs text-bone/60">{m.hint}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-bone/55">
            Al confirmar verás las instrucciones para pagar y podrás enviar el
            comprobante. La obra queda reservada mientras se valida el pago.
          </p>
        </fieldset>

        <div className="space-y-1.5">
          <Label htmlFor="order_notes">Notas (opcional)</Label>
          <textarea
            id="order_notes"
            name="order_notes"
            rows={3}
            placeholder="Referencia de pago, indicaciones de envío, etc."
            className="w-full rounded-md border-2 border-gce-concrete/15 bg-gce-structure-soft px-3 py-2 text-sm text-bone outline-none transition focus:border-gce-accent"
          />
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            name="accept_terms"
            required
            className="mt-0.5 h-4 w-4 rounded border-gce-concrete/15"
          />
          <span>{t("buyer.acceptTerms")}</span>
        </label>

        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-700">
            {tErr("generic")}: {error}
          </p>
        )}

        <Button type="submit" disabled={isPending} size="lg">
          {isPending ? t("submitting") : t("submit")}
        </Button>
      </div>

      {/* Resumen */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-gce-concrete/15 bg-gce-structure-soft p-5">
          <h2 className="mb-3 text-xs uppercase tracking-wider text-bone/65">
            {t("summary")}
          </h2>
          <ul className="space-y-2 text-sm">
            {items.map((i) => (
              <li
                key={i.workId}
                className="flex items-start justify-between gap-3 border-b border-gce-concrete/15 pb-2"
              >
                <span className="flex-1">{i.title}</span>
                <span className="text-bone/65">USD {i.priceUsd}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-gce-concrete/15 pt-3">
            <span className="text-sm text-bone/65">{t("subtotal")}</span>
            <span className="font-medium">USD {total.toFixed(2)}</span>
          </div>
        </div>
      </aside>
    </form>
  );
}
