import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import {
  getArtistBySlug,
  getArtistCollections,
  getArtistWorks,
} from "@/lib/public/artist-data";
import {
  PRIVATE_COLLECTION_ROUTE,
  PRIVATE_COLLECTION_SLUG,
} from "@/lib/public/private-collection";
import { Link } from "@/lib/i18n/navigation";

export default async function CollectionsIndex({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const t = await getTranslations("collections");
  const [collections, works] = await Promise.all([
    getArtistCollections(artist.id),
    getArtistWorks(artist.id),
  ]);
  // Portadilla de respaldo: si la serie no tiene portada cargada en el admin,
  // se usa la obra más reciente de esa serie que tenga foto.
  const fallbackCover = new Map<string, string>();
  for (const w of works) {
    if (w.collection_id && w.primary_image_url && !fallbackCover.has(w.collection_id)) {
      fallbackCover.set(w.collection_id, w.primary_image_url);
    }
  }

  const eyebrow =
    locale === "en"
      ? "01 · SERIES & BODIES OF WORK"
      : "01 · SERIES Y CUERPOS DE OBRA";
  const headline = locale === "en" ? "COLLECTIONS" : "COLECCIONES";
  const countLabel = locale === "en" ? "SERIES" : "SERIES";
  const ctaNext =
    locale === "en" ? "VIEW RECENT WORK →" : "VER OBRA RECIENTE →";

  return (
    <main className="bg-gce-structure">
      {/* HERO INDEXADO con patrón Linea GCE de fondo */}
      <section className="relative overflow-hidden bg-gce-structure">
        <Image
          src="/brand/gerardo-campos/instagram/HD-02.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.12]"
        />
        <div className="absolute inset-0 bg-gce-structure/85" />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <div className="eyebrow mb-4 text-gce-accent">{eyebrow}</div>
            <h1 className="display text-5xl text-bone text-balance sm:text-7xl">
              {headline}
            </h1>
            <p className="mt-5 max-w-prose text-base text-bone/75">
              {t("subtitle")}
            </p>
            <div className="mt-8 flex items-baseline gap-4">
              <span className="display text-4xl text-gce-accent">
                {String(collections.length).padStart(2, "0")}
              </span>
              <span className="eyebrow text-bone/75">{countLabel}</span>
            </div>
          </div>
          <div className="relative hidden h-64 lg:block">
            <div
              className="absolute right-0 top-1/2"
              style={{ transform: "translateY(-50%)" }}
            >
              <Image
                src="/brand/gerardo-campos/stickers/STICKER-02.png"
                alt=""
                width={1773}
                height={888}
                className="h-auto w-56 opacity-50 lg:w-64"
              />
            </div>
          </div>
        </div>
        <div className="relative z-10 border-t border-gce-concrete/15" />
      </section>

      {/* SERIES — colecciones ordenadas por display_order (Bóveda es una colección
          real más, con display_order=0 para ir primera).
          "A Gran Escala" lleva tratamiento destacado (más grande) dentro de la misma grilla. */}
      <section className="bg-gce-structure-soft">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
          <div className="mb-8">
            <div className="eyebrow text-gce-accent">
              {locale === "en" ? "Current series" : "Series actuales"}
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((c, idx) => {
              const name = locale === "en" ? c.name_en : c.name_es;
              const description =
                locale === "en" ? c.description_en : c.description_es;
              const num = String(idx + 1).padStart(2, "0");
              const isFeatured = c.slug === "a-gran-escala";
              const href =
                c.slug === "penguin-endless-love"
                  ? `/${slug}/penguin`
                  : c.slug === PRIVATE_COLLECTION_SLUG
                    ? `/${slug}/${PRIVATE_COLLECTION_ROUTE}`
                    : `/${slug}/colecciones/${c.slug}`;
              return (
                <Link
                  key={c.id}
                  href={href}
                  className={`group block overflow-hidden border-2 bg-gce-structure transition hover:-translate-y-0.5 gce-badge ${
                    isFeatured
                      ? "border-gce-accent sm:col-span-2 lg:col-span-2"
                      : "border-gce-concrete/15 hover:border-gce-accent"
                  }`}
                >
                  <div
                    className={`relative bg-gce-structure-soft ${
                      isFeatured ? "aspect-[16/9]" : "aspect-[4/3]"
                    }`}
                  >
                    {c.cover_image_url ? (
                      <Image
                        src={c.cover_image_url}
                        alt={name}
                        fill
                        sizes="(min-width: 1024px) 33vw, 50vw"
                        className="object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                    ) : fallbackCover.has(c.id) ? (
                      <Image
                        src={fallbackCover.get(c.id) ?? ""}
                        alt={name}
                        fill
                        sizes="(min-width: 1024px) 33vw, 50vw"
                        className="bg-white object-contain p-3 transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center">
                        <Image
                          src="/brand/gerardo-campos/logo-isotype-color.png"
                          alt=""
                          width={160}
                          height={160}
                          className="h-1/2 w-auto opacity-25"
                        />
                      </div>
                    )}
                    {isFeatured && (
                      <span className="absolute right-3 top-3 bg-gce-accent px-3 py-1 display text-[10px] uppercase tracking-[0.18em] text-gce-structure">
                        {locale === "en" ? "Featured" : "Destacada"}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 p-5">
                    <div className="eyebrow text-gce-accent">{num}</div>
                    <div
                      className={`display text-bone group-hover:text-gce-accent ${
                        isFeatured ? "text-3xl" : "text-2xl"
                      }`}
                    >
                      {name}
                    </div>
                    {description && (
                      <p className="line-clamp-3 text-sm leading-relaxed text-bone/75">
                        {description}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA SIGUIENTE */}
      <section className="bg-gce-accent">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-4 py-8 sm:py-10">
          <span className="eyebrow text-gce-structure/70">
            {locale === "en" ? "NEXT" : "SIGUIENTE"}
          </span>
          <Link
            href={`/${slug}/colecciones/boveda`}
            className="display text-2xl text-gce-structure transition hover:opacity-80 sm:text-3xl"
          >
            {ctaNext}
          </Link>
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
  const t = await getTranslations({ locale, namespace: "collections" });
  return { title: t("title") };
}
