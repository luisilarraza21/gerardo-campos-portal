import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug } from "@/lib/public/artist-data";
import { CheckoutForm } from "./checkout-form";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const t = await getTranslations("shop");
  const isEs = locale === "es";

  const eyebrow = "04 · CHECKOUT";
  const headline = isEs ? "FINALIZA TU COMPRA" : "COMPLETE YOUR PURCHASE";

  return (
    <main className="bg-gce-structure text-bone">
      {/* Breadcrumb */}
      <div className="border-b-2 border-gce-concrete/15 bg-gce-structure">
        <div className="mx-auto max-w-6xl px-4 py-5">
          <nav className="eyebrow text-bone/65">
            <Link
              href={`/${slug}/tienda`}
              className="transition hover:text-gce-accent"
            >
              {isEs ? "TIENDA" : "SHOP"}
            </Link>
            <span className="mx-2 text-gce-accent">·</span>
            <span className="text-bone">CHECKOUT</span>
          </nav>
        </div>
      </div>

      {/* Hero compacto */}
      <section className="relative overflow-hidden bg-gce-structure">
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-05.png"
          alt=""
          width={1773}
          height={888}
          className="pointer-events-none absolute -right-6 top-8 hidden w-[220px] h-auto rotate-[6deg] opacity-20 sm:block"
        />
        <div className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
          <div className="eyebrow text-gce-accent">{eyebrow}</div>
          <h1 className="display mt-4 text-5xl text-bone sm:text-7xl text-balance">
            {headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base text-bone/75">
            {t("checkoutSubtitle")}
          </p>
        </div>
      </section>

      {/* Aviso transaccional */}
      <section className="border-y-2 border-gce-accent/40 bg-gce-structure-soft">
        <div className="mx-auto flex max-w-6xl items-start gap-4 px-4 py-5">
          <div className="relative h-10 w-10 shrink-0">
            <Image
              src="/brand/gerardo-campos/logo-badge-color.png"
              alt=""
              fill
              className="object-contain"
            />
          </div>
          <p className="text-sm text-bone/85 sm:text-base">
            {t("checkoutNotice")}
          </p>
        </div>
      </section>

      {/* Form + Resumen */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Formulario checkout */}
          <div className="border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge p-6 sm:p-10">
            <div className="eyebrow mb-2 text-gce-accent">
              {isEs ? "DATOS DEL COMPRADOR" : "BUYER DETAILS"}
            </div>
            <h2 className="display mb-8 text-2xl text-bone sm:text-3xl">
              {t("checkoutTitle")}
            </h2>
            <CheckoutForm artistSlug={slug} />
          </div>

          {/* Resumen lateral */}
          <aside className="lg:sticky lg:top-24 h-fit border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge p-6">
            <div className="eyebrow text-gce-accent">
              {isEs ? "TU PEDIDO" : "YOUR ORDER"}
            </div>
            <div className="mt-4 space-y-3 border-b-2 border-gce-concrete/15 pb-4 text-sm text-bone/75">
              <div className="flex items-center justify-between">
                <span className="uppercase tracking-[0.15em]">
                  {isEs ? "Artículos" : "Items"}
                </span>
                <span className="text-bone">—</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="uppercase tracking-[0.15em]">
                  {isEs ? "Envío" : "Shipping"}
                </span>
                <span className="text-bone">
                  {isEs ? "A coordinar" : "TBD"}
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-end justify-between">
              <span className="eyebrow text-bone/65">Total</span>
              <span className="display text-3xl text-gce-accent sm:text-4xl">
                —
              </span>
            </div>
            <p className="mt-4 text-xs text-bone/55">
              {isEs ? "CREANDO PARA EL FUTURO" : "CREATING FOR THE FUTURE"}
            </p>
          </aside>
        </div>
      </section>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return { title: "—" };
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("checkoutTitle") };
}
