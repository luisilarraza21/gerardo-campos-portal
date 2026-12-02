import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import {
  getArtistBySlug,
  getArtistCollections,
} from "@/lib/public/artist-data";
import { getShopWorks } from "@/lib/public/shop-data";
import { Link } from "@/lib/i18n/navigation";
import { AddToCartButton } from "./add-to-cart";
import { BuyNowButton } from "./buy-now-button";

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; artist: string }>;
  searchParams: Promise<{ col?: string; q?: string }>;
}) {
  const { locale, artist: slug } = await params;
  const { col, q } = await searchParams;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const t = await getTranslations("shop");
  const tWork = await getTranslations("work");
  const [works, collections] = await Promise.all([
    getShopWorks(artist.id, { collectionSlug: col, q }),
    getArtistCollections(artist.id),
  ]);

  const isEn = locale === "en";
  const eyebrow = isEn ? "04 · AVAILABLE WORKS" : "04 · OBRAS DISPONIBLES";
  const headline = isEn ? "SHOP" : "TIENDA";
  const searchLabel = isEn ? "Search" : "Buscar";
  const collectionLabel = isEn ? "Collection" : "Colección";
  const allLabel = isEn ? "All" : "Todas";
  const filterLabel = isEn ? "Filter" : "Filtrar";
  const clearLabel = isEn ? "Clear" : "Limpiar";

  return (
    <main className="bg-gce-structure">
      {/* Hero + carrito */}
      <section className="relative overflow-hidden bg-gce-structure">
        {/* Patrón Linea GCE de fondo (mismo look que /eventos) */}
        <Image
          src="/brand/gerardo-campos/instagram/HD-06.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.15]"
        />
        <div className="absolute inset-0 bg-gce-structure/85" />
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <div className="eyebrow text-gce-accent">{eyebrow}</div>
          <h1 className="display mt-4 text-5xl text-bone sm:text-7xl text-balance">
            {headline}
          </h1>
          <p className="mt-6 max-w-xl text-base text-bone/75 sm:text-lg">
            {t("subtitle")}
          </p>
        </div>
        {/* CartPanel se renderiza como botón flotante fijo a la derecha,
            no necesita un contenedor en el hero. */}
        
      </section>

      {/* Filtros */}
      <section className="bg-gce-structure-soft">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <form
            method="get"
            className="flex flex-wrap items-end gap-4 border-2 border-gce-concrete/15 bg-gce-structure p-5"
          >
            <div className="min-w-[200px] flex-1">
              <label className="eyebrow text-bone/65">{searchLabel}</label>
              <input
                type="text"
                name="q"
                defaultValue={q ?? ""}
                placeholder={isEn ? "Title..." : "Título..."}
                className="mt-2 h-11 w-full border-2 border-gce-concrete/15 bg-gce-structure-soft px-3 text-sm text-bone outline-none transition focus:border-gce-accent"
              />
            </div>
            <div>
              <label className="eyebrow text-bone/65">{collectionLabel}</label>
              <select
                name="col"
                defaultValue={col ?? ""}
                className="mt-2 h-11 border-2 border-gce-concrete/15 bg-gce-structure-soft px-3 text-sm text-bone outline-none transition focus:border-gce-accent"
              >
                <option value="">{allLabel}</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {isEn ? c.name_en : c.name_es}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge display"
            >
              {filterLabel}
            </button>
            {(q || col) && (
              <Link
                href={`/${slug}/tienda`}
                className="eyebrow text-bone/65 transition hover:text-gce-accent"
              >
                {clearLabel}
              </Link>
            )}
          </form>
        </div>
      </section>

      {/* Grid obras / Empty */}
      <section className="bg-gce-structure">
        <div className="mx-auto max-w-6xl px-4 py-16">
          {works.length === 0 ? (
            <div className="relative flex flex-col items-center justify-center gap-6 border-2 border-dashed border-gce-concrete/30 bg-gce-structure-soft px-6 py-16 text-center">
              <Image
                src="/brand/gerardo-campos/stickers/STICKER-05.png"
                alt=""
                width={1773}
                height={888}
                className="h-32 w-32 object-contain opacity-90"
              />
              <p className="display text-2xl text-bone sm:text-3xl">
                {t("empty")}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((w) => {
                const title = isEn ? w.title_en ?? w.title_es : w.title_es;
                const priceLabel =
                  w.price_display === "public" && w.price_usd
                    ? `USD ${w.price_usd}`
                    : w.price_display === "sold"
                      ? tWork("statusSold")
                      : tWork("priceConsult");
                const canAddToCart =
                  w.price_display === "public" && Number(w.price_usd) > 0;
                return (
                  <article
                    key={w.id}
                    className="relative flex flex-col overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge"
                  >
                    <Link
                      href={`/${slug}/obra/${w.slug}`}
                      className="group relative block"
                    >
                      {/* Aspect 3:4 + object-contain: el sculpture vertical
                          (~781×1200) se ve COMPLETO sin recortar la cabeza.
                          Padding sutil + bg matching #2A2A2A para fundido. */}
                      <div className="relative aspect-[3/4] overflow-hidden bg-gce-canvas">
                        {w.primary_image_url && (
                          <Image
                            src={w.primary_image_url}
                            alt={title}
                            fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            className="object-contain p-4 transition duration-500 group-hover:scale-[1.03]"
                          />
                        )}
                        <div
                          aria-hidden
                          className="pointer-events-none absolute bottom-3 right-3 opacity-20"
                        >
                          <Image
                            src="/brand/gerardo-campos/logo-isotype-white.png"
                            alt=""
                            width={48}
                            height={48}
                            className="h-10 w-10 object-contain"
                          />
                        </div>
                      </div>
                    </Link>
                    <div className="flex flex-1 flex-col gap-3 p-5">
                      <Link
                        href={`/${slug}/obra/${w.slug}`}
                        className="block"
                      >
                        <div className="display text-xl text-bone leading-tight">
                          {title}
                        </div>
                        <div className="mt-1 text-xs text-bone/75">
                          {w.year}
                          {w.technique && ` · ${w.technique}`}
                        </div>
                      </Link>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                        <span className="display text-lg text-gce-accent">
                          {priceLabel}
                        </span>
                        {canAddToCart ? (
                          <div className="flex gap-1.5">
                            <AddToCartButton
                              item={{
                                artistSlug: slug,
                                workId: w.id,
                                workSlug: w.slug,
                                title,
                                priceUsd: Number(w.price_usd),
                                imageUrl: w.primary_image_url,
                              }}
                            />
                            <BuyNowButton
                              item={{
                                artistSlug: slug,
                                workId: w.id,
                                workSlug: w.slug,
                                title,
                                priceUsd: Number(w.price_usd),
                                imageUrl: w.primary_image_url,
                              }}
                            />
                          </div>
                        ) : (
                          <Link
                            href={`/${slug}/contacto?work=${w.slug}`}
                            className="eyebrow text-bone/75 underline-offset-4 transition hover:text-gce-accent hover:underline"
                          >
                            {tWork("inquireAbout")}
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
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
  return { title: t("title") };
}
