import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import {
  getArtistBySlug,
  getWorkBySlug,
} from "@/lib/public/artist-data";
import { Link } from "@/lib/i18n/navigation";
import {
  PRIVATE_COLLECTION_SLUG,
} from "@/lib/public/private-collection";
import { BuyNowButton } from "../../tienda/buy-now-button";
import { AddToCartButton } from "../../tienda/add-to-cart";
import { WorkLightbox } from "./work-lightbox";
import { ArtworkFrame } from "@/components/public/artwork-frame";

export default async function WorkPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string; slug: string }>;
}) {
  const { locale, artist: artistSlug, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(artistSlug);
  if (!artist) notFound();
  const work = await getWorkBySlug(artist.id, slug);
  if (!work) notFound();

  const t = await getTranslations("work");

  const title = locale === "en" ? work.title_en ?? work.title_es : work.title_es;
  const description =
    locale === "en" ? work.description_en : work.description_es;
  const collection = Array.isArray(work.collections)
    ? work.collections[0]
    : (work.collections as
        | { slug: string; name_es: string; name_en: string }
        | null);
  const collectionName = collection
    ? locale === "en"
      ? collection.name_en
      : collection.name_es
    : null;

  const statusLabel = {
    available: t("statusAvailable"),
    sold: t("statusSold"),
    reserved: t("statusReserved"),
    private: t("statusPrivate"),
  }[work.status as "available" | "sold" | "reserved" | "private"];

  const eyebrow = collectionName
    ? `${locale === "en" ? "WORK" : "OBRA"} · ${collectionName}`
    : locale === "en"
      ? "WORK"
      : "OBRA";

  const additionalImages = Array.isArray(work.additional_images)
    ? (work.additional_images as string[])
    : [];
  const galleryImgs = additionalImages.map((url, i) => ({
    url,
    alt: `${title} — ${i + 2}`,
  }));

  // Los objetos privados no se venden ni muestran disponibilidad. Se mira el
  // estado de la obra: su colección puede estar sin publicar y no leerse aquí.
  const isPrivateObject =
    work.status === "private" || collection?.slug === PRIVATE_COLLECTION_SLUG;

  const isPurchasable =
    !isPrivateObject &&
    work.is_for_sale &&
    work.price_display === "public" &&
    work.price_usd &&
    Number(work.price_usd) > 0;

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* Breadcrumb */}
      <section className="bg-gce-structure border-b-2 border-gce-concrete/15">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <nav className="eyebrow text-bone/65 flex flex-wrap items-center gap-2">
            <Link href={`/${artistSlug}/tienda`} className="hover:text-gce-accent transition">
              {locale === "en" ? "STORE" : "TIENDA"}
            </Link>
            {collection && (
              <>
                <span className="text-gce-accent">·</span>
                <Link
                  href={`/${artistSlug}/colecciones/${collection.slug}`}
                  className="hover:text-gce-accent transition"
                >
                  {collectionName}
                </Link>
              </>
            )}
            <span className="text-gce-accent">·</span>
            <span className="text-gce-canvas truncate">{title}</span>
          </nav>
        </div>
      </section>

      {/* Hero obra split */}
      <section className="bg-gce-structure">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
            {/* Galería sticky */}
            <div className="lg:sticky lg:top-24 lg:self-start space-y-4">
              {/* El marco toma la proporción de la obra: la imagen lo cubre
                  entero sin recortarse y entra completa en la pantalla. */}
              {work.primary_image_url && (
                <ArtworkFrame
                  src={work.primary_image_url}
                  alt={title}
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  priority
                  maxHeight="75svh"
                  className="border-2 border-gce-concrete/15 gce-badge"
                >
                  {/* Watermark logo-isotype bottom-right */}
                  <div className="pointer-events-none absolute bottom-4 right-4 opacity-20">
                    <Image
                      src="/brand/gerardo-campos/logo-isotype-white.png"
                      alt=""
                      width={64}
                      height={64}
                      className="h-12 w-12 sm:h-16 sm:w-16"
                    />
                  </div>
                </ArtworkFrame>
              )}

              {galleryImgs.length > 0 && (
                <WorkLightbox images={galleryImgs} layout="strip" />
              )}
            </div>

            {/* Metadatos */}
            <div className="space-y-8">
              <header className="space-y-4">
                <div className="eyebrow text-gce-accent">{eyebrow}</div>
                <h1 className="display text-5xl text-bone sm:text-7xl text-balance">
                  {title}
                </h1>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {!isPrivateObject && (
                    <span className="eyebrow border-2 border-gce-canvas/30 px-3 py-1 text-bone/85">
                      {statusLabel}
                    </span>
                  )}
                  {work.is_certified && (
                    <span className="eyebrow bg-gce-accent px-3 py-1 text-gce-structure gce-badge">
                      {t("certified")}
                    </span>
                  )}
                </div>
              </header>

              <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-3 text-sm border-t-2 border-gce-concrete/15 pt-6">
                <dt className="eyebrow text-bone/55">{t("year")}</dt>
                <dd className="text-bone/85">{work.year}</dd>
                {work.technique && (
                  <>
                    <dt className="eyebrow text-bone/55">{t("technique")}</dt>
                    <dd className="text-bone/85">{work.technique}</dd>
                  </>
                )}
                {(work.width_cm || work.height_cm) && (
                  <>
                    <dt className="eyebrow text-bone/55">{t("dimensions")}</dt>
                    <dd className="text-bone/85">
                      {[work.height_cm, work.width_cm, work.depth_cm]
                        .filter(Boolean)
                        .map((v) => `${v} cm`)
                        .join(" × ")}
                    </dd>
                  </>
                )}
                {work.edition_total > 1 && (
                  <>
                    <dt className="eyebrow text-bone/55">{t("edition")}</dt>
                    <dd className="text-bone/85">
                      {t("editionOf", {
                        number: work.edition_number,
                        total: work.edition_total,
                      })}
                    </dd>
                  </>
                )}
              </dl>

              {description && (
                <p className="whitespace-pre-line text-bone/75 leading-relaxed">
                  {description}
                </p>
              )}

              {/* Precio + CTAs */}
              <div className="border-t-2 border-gce-concrete/15 pt-6 space-y-5">
                {isPurchasable ? (
                  <>
                    <div className="display text-5xl text-gce-accent">
                      USD {work.price_usd}
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <AddToCartButton
                        item={{
                          artistSlug,
                          workId: work.id,
                          workSlug: work.slug,
                          title,
                          priceUsd: Number(work.price_usd),
                          imageUrl: work.primary_image_url,
                        }}
                      />
                      <BuyNowButton
                        item={{
                          artistSlug,
                          workId: work.id,
                          workSlug: work.slug,
                          title,
                          priceUsd: Number(work.price_usd),
                          imageUrl: work.primary_image_url,
                        }}
                      />
                      <Link
                        href={`/${artistSlug}/contacto?work=${work.slug}`}
                        className="inline-flex h-12 items-center justify-center border-2 border-gce-canvas/30 px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-canvas hover:border-gce-accent hover:text-gce-accent transition"
                      >
                        {locale === "en" ? "INQUIRE" : "CONSULTAR"}
                      </Link>
                    </div>
                  </>
                ) : isPrivateObject ? (
                  <p className="text-sm text-bone/75">
                    {locale === "en"
                      ? "Private collection object. Not for sale."
                      : "Objeto de colección privada. No está a la venta."}
                  </p>
                ) : (
                  <>
                    {work.status !== "sold" && (
                      <p className="text-sm text-bone/75">
                        {locale === "en"
                          ? "Price on request: it depends on logistics, shipping destination and framing."
                          : "Precio a consulta: depende de la logística, el lugar de envío y el enmarcado."}
                      </p>
                    )}
                    <Link
                      href={`/${artistSlug}/contacto?work=${work.slug}`}
                      className="inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
                    >
                      {locale === "en" ? "Ask about this piece" : "Consultar esta pieza"}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Certificado autenticidad */}
      {work.is_certified && (
        <section className="bg-gce-structure-soft border-y-2 border-gce-concrete/15">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
            <div className="relative border-2 border-gce-accent/40 bg-gce-structure-soft p-8 sm:p-12 gce-badge">
              {/* Sello corner */}
              <div className="absolute -top-6 -right-6 sm:-top-8 sm:-right-8">
                <Image
                  src="/brand/gerardo-campos/logo-badge-color.png"
                  alt=""
                  width={96}
                  height={96}
                  className="h-20 w-20 sm:h-24 sm:w-24"
                />
              </div>

              <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="space-y-4 max-w-2xl">
                  <div className="eyebrow text-gce-accent">
                    {locale === "en" ? "AUTHENTICITY" : "AUTENTICIDAD"}
                  </div>
                  <h2 className="display text-3xl text-bone sm:text-5xl">
                    {locale === "en" ? "CERTIFIED WORK" : "OBRA CERTIFICADA"}
                  </h2>
                  <p className="text-bone/75 leading-relaxed">
                    {t("certifiedNote")}
                  </p>
                  <Link
                    href={`/${artistSlug}/passport/${work.slug}`}
                    className="inline-flex h-12 items-center justify-center border-2 border-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-accent hover:bg-gce-accent hover:text-gce-structure transition gce-badge"
                  >
                    {locale === "en"
                      ? "VIEW PASSPORT"
                      : "VER PASAPORTE"}
                  </Link>
                </div>

                <div className="hidden lg:block">
                  <Image
                    src="/brand/gerardo-campos/stickers/STICKER-05.png"
                    alt=""
                    width={1773}
                    height={888}
                    className="h-40 w-40 object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Inspiración / nota artista */}
      {work.inspiration && (
        <section className="bg-gce-structure">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="border-l-2 border-gce-accent pl-8 sm:pl-12 relative">
              <Image
                src="/brand/gerardo-campos/signature-white.png"
                alt=""
                width={1715}
                height={651}
                className="mb-6 h-12 w-auto opacity-80"
              />
              <div className="eyebrow text-gce-accent mb-4">
                {t("inspiration")}
              </div>
              <p className="whitespace-pre-line text-lg italic text-bone/85 leading-relaxed sm:text-xl">
                {work.inspiration}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Galería adicional */}
      {additionalImages.length > 0 && (
        <section className="bg-gce-structure border-t-2 border-gce-concrete/15">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="eyebrow text-gce-accent mb-3">
              {locale === "en" ? "DETAILS" : "DETALLES"}
            </div>
            <h2 className="display text-3xl text-bone sm:text-5xl mb-10">
              {locale === "en" ? "MORE VIEWS" : "MÁS VISTAS"}
            </h2>
            <WorkLightbox images={galleryImgs} layout="grid" />
          </div>
        </section>
      )}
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
  const work = await getWorkBySlug(artist.id, slug);
  if (!work) return { title: "—" };
  const title = locale === "en" ? work.title_en ?? work.title_es : work.title_es;
  const description = locale === "en" ? work.description_en : work.description_es;
  return {
    title,
    description: description ?? undefined,
    openGraph: {
      title,
      description: description ?? undefined,
      images: work.primary_image_url ? [{ url: work.primary_image_url }] : [],
      type: "article",
    },
  };
}
