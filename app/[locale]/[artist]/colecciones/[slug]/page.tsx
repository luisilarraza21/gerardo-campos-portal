import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import {
  getArtistBySlug,
  getCollectionBySlug,
  getArtistWorks,
} from "@/lib/public/artist-data";
import { Link, redirect } from "@/lib/i18n/navigation";
import {
  PRIVATE_COLLECTION_ROUTE,
  PRIVATE_COLLECTION_SLUG,
} from "@/lib/public/private-collection";

export default async function CollectionDetail({
  params,
}: {
  params: Promise<{ locale: string; artist: string; slug: string }>;
}) {
  const { locale, artist: artistSlug, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  // La colección de objetos privados tiene su propia ruta (sin precios ni compra).
  if (slug === PRIVATE_COLLECTION_SLUG) {
    redirect({ href: `/${artistSlug}/${PRIVATE_COLLECTION_ROUTE}`, locale });
  }

  const artist = await getArtistBySlug(artistSlug);
  if (!artist) notFound();
  const collection = await getCollectionBySlug(artist.id, slug);
  if (!collection) notFound();

  const tCol = await getTranslations("collections");
  const works = await getArtistWorks(artist.id, { collectionId: collection.id });

  const name = locale === "en" ? collection.name_en : collection.name_es;
  const description =
    locale === "en" ? collection.description_en : collection.description_es;

  const eyebrow = locale === "en" ? "01 · SERIES" : "01 · SERIE";
  const worksLabel = locale === "en" ? "WORKS" : "OBRAS";
  const backLabel =
    locale === "en" ? "← BACK TO COLLECTIONS" : "← VOLVER A COLECCIONES";
  const nextLabel = locale === "en" ? "NEXT SERIES →" : "SIGUIENTE SERIE →";
  const collectionsLabel = locale === "en" ? "COLLECTIONS" : "COLECCIONES";

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* Breadcrumb */}
      <section className="bg-gce-structure border-b-2 border-gce-concrete/15">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <div className="eyebrow text-bone/75">
            <Link
              href={`/${artistSlug}/colecciones`}
              className="hover:text-gce-accent transition"
            >
              {collectionsLabel}
            </Link>
            <span className="text-gce-accent mx-2">·</span>
            <span className="text-bone">{name}</span>
          </div>
        </div>
      </section>

      {/* Hero colección */}
      <section className="bg-gce-structure border-b-2 border-gce-concrete/15">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-20">
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            {/* Cover izquierda */}
            <div className="relative aspect-[4/5] w-full overflow-hidden border-2 border-gce-concrete/15 bg-white gce-badge-filled">
              {works[0]?.primary_image_url ? (
                <Image
                  src={works[0].primary_image_url}
                  alt={name}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-contain p-4"
                  priority
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span className="display text-bone/25 text-4xl">
                    {collectionsLabel}
                  </span>
                </div>
              )}
            </div>

            {/* Texto derecha */}
            <div className="relative flex flex-col justify-center">
              <div className="eyebrow text-gce-accent">{eyebrow}</div>
              <h1 className="display mt-4 text-5xl text-bone sm:text-7xl text-balance">
                {name}
              </h1>
              {description && (
                <p className="mt-6 text-base text-bone/75 leading-relaxed max-w-xl">
                  {description}
                </p>
              )}
              <div className="mt-8 flex items-baseline gap-3">
                <span className="display text-5xl text-gce-accent">
                  {works.length}
                </span>
                <span className="display text-2xl text-bone/85">
                  {worksLabel}
                </span>
              </div>

              {/* Signature recta */}
              <div className="pointer-events-none absolute right-0 bottom-0 opacity-30">
                <Image
                  src="/brand/gerardo-campos/signature-white.png"
                  alt=""
                  width={1715}
                  height={651}
                  className="h-[60px] w-auto"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grid obras */}
      <section className="bg-gce-structure-soft border-b-2 border-gce-concrete/15">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-20">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <div className="eyebrow text-gce-accent">02 · {worksLabel}</div>
              <h2 className="display mt-3 text-3xl text-bone sm:text-5xl">
                {tCol("worksCount", { count: works.length })}
              </h2>
            </div>
          </div>

          {works.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {works.map((w) => {
                const title =
                  locale === "en" ? w.title_en ?? w.title_es : w.title_es;
                return (
                  <Link
                    key={w.id}
                    href={`/${artistSlug}/obra/${w.slug}`}
                    className="group relative block overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure gce-badge transition hover:-translate-y-1"
                  >
                    {/* Watermark isotype */}
                    <div className="pointer-events-none absolute right-3 bottom-3 z-10 opacity-20">
                      <Image
                        src="/brand/gerardo-campos/logo-isotype-white.png"
                        alt=""
                        width={40}
                        height={40}
                        className="object-contain"
                      />
                    </div>

                    <div className="relative aspect-square overflow-hidden bg-white">
                      {w.primary_image_url && (
                        <Image
                          src={w.primary_image_url}
                          alt={title}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-contain p-3 transition duration-500 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="p-5">
                      <div className="display text-xl text-bone">{title}</div>
                      <div className="mt-2 text-xs text-bone/75 uppercase tracking-[0.15em]">
                        {w.year}
                        {w.technique && ` · ${w.technique}`}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="border-2 border-gce-concrete/15 bg-gce-structure gce-badge p-12 text-center">
              <p className="text-bone/65">
                {tCol("worksCount", { count: 0 })}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Footer navegación */}
      <section className="bg-gce-structure">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <Link
              href={`/${artistSlug}/colecciones`}
              className="inline-flex h-12 items-center justify-center border-2 border-gce-canvas/30 px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-canvas hover:border-gce-accent hover:text-gce-accent transition"
            >
              {backLabel}
            </Link>
            <Link
              href={`/${artistSlug}/colecciones`}
              className="inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
            >
              {nextLabel}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; artist: string; slug: string }>;
}) {
  const { locale, artist: artistSlug, slug } = await params;
  const artist = await getArtistBySlug(artistSlug);
  if (!artist) return { title: "—" };
  const collection = await getCollectionBySlug(artist.id, slug);
  if (!collection) return { title: "—" };
  return {
    title: locale === "en" ? collection.name_en : collection.name_es,
  };
}
