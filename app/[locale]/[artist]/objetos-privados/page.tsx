/**
 * /objetos-privados — Colección de Objetos de Diseño Privados.
 *
 * Obras intervenidas por Gerardo que ya tienen dueño. Se alimenta de la
 * colección con slug `objetos-de-diseno-privados` (ver lib/public/private-collection.ts).
 * No hay precio, carrito ni CTA de compra: son piezas ya adquiridas. Tampoco
 * se muestra el nombre del propietario. Mientras la colección no esté
 * publicada en el admin, la ruta responde 404 (no se filtra que existe).
 */
import { notFound } from "next/navigation";
import { ArtworkFrame } from "@/components/public/artwork-frame";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import {
  getArtistBySlug,
  getArtistWorks,
  getCollectionBySlug,
} from "@/lib/public/artist-data";
import { PRIVATE_COLLECTION_SLUG } from "@/lib/public/private-collection";
import { Link } from "@/lib/i18n/navigation";

export default async function PrivateObjectsPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();
  const collection = await getCollectionBySlug(artist.id, PRIVATE_COLLECTION_SLUG);
  if (!collection) notFound();

  const works = await getArtistWorks(artist.id, { collectionId: collection.id });

  const isEs = locale === "es";
  const name = isEs ? collection.name_es : collection.name_en;
  const description = isEs ? collection.description_es : collection.description_en;

  return (
    <main className="bg-gce-structure text-bone">
      {/* Breadcrumb */}
      <section className="border-b-2 border-gce-concrete/15">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <div className="eyebrow text-bone/75">
            <Link
              href={`/${slug}/colecciones`}
              className="transition hover:text-gce-accent"
            >
              {isEs ? "COLECCIONES" : "COLLECTIONS"}
            </Link>
            <span className="mx-2 text-gce-accent">·</span>
            <span className="text-bone">{name}</span>
          </div>
        </div>
      </section>

      {/* Hero */}
      <section className="relative overflow-hidden border-b-2 border-gce-concrete/15">
        <Image
          src="/brand/gerardo-campos/stickers/STICKER-02.png"
          alt=""
          aria-hidden
          width={1773}
          height={888}
          className="pointer-events-none absolute -right-16 top-8 hidden h-[320px] w-[320px] object-contain opacity-15 sm:block"
        />
        <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div>
            <div className="eyebrow text-gce-accent">
              {isEs ? "Piezas intervenidas · Ya tienen dueño" : "Intervened pieces · Already owned"}
            </div>
            <h1 className="display mt-4 text-5xl text-bone text-balance sm:text-7xl">
              {name}
            </h1>
            <p className="mt-6 max-w-prose text-base leading-relaxed text-bone/75 sm:text-lg">
              {description ||
                (isEs
                  ? "Objetos de diseño intervenidos por Gerardo Campos que hoy viven en manos de sus propietarios. Un registro de piezas únicas que ya encontraron su lugar."
                  : "Design objects intervened by Gerardo Campos that now live with their owners. A record of unique pieces that have already found their place.")}
            </p>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="display text-6xl text-gce-accent sm:text-7xl">
              {String(works.length).padStart(2, "0")}
            </span>
            <span className="eyebrow text-bone/65">
              {isEs ? "Piezas" : "Pieces"}
            </span>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        {works.length === 0 ? (
          <div className="border-2 border-dashed border-gce-concrete/25 p-12 text-center sm:p-20">
            <Image
              src="/brand/gerardo-campos/logo-isotype-white.png"
              alt=""
              width={120}
              height={120}
              className="mx-auto opacity-30"
            />
            <h2 className="display mt-6 text-3xl text-bone">
              {isEs ? "COLECCIÓN EN PROCESO" : "COLLECTION IN PROGRESS"}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-bone/75">
              {isEs
                ? "Estamos catalogando las piezas de esta colección."
                : "We are cataloguing the pieces in this collection."}
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            {works.map((w, idx) => {
              const title = isEs ? w.title_es : (w.title_en ?? w.title_es);
              const num = String(idx + 1).padStart(2, "0");
              return (
                <Link
                  key={w.id}
                  href={`/${slug}/obra/${w.slug}`}
                  className="group mb-6 block break-inside-avoid overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure transition hover:-translate-y-0.5 hover:border-gce-accent gce-badge"
                >
                  <div
                    className={`relative bg-white ${w.primary_image_url ? "" : "aspect-square"}`}
                  >
                    {w.primary_image_url ? (
                      <ArtworkFrame
                        src={w.primary_image_url}
                        alt={title}
                        sizes="(min-width: 1024px) 33vw, 50vw"
                        maxHeight="80svh"
                        imageClassName="transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="absolute inset-0 grid place-items-center">
                        <Image
                          src="/brand/gerardo-campos/logo-isotype-white.png"
                          alt=""
                          width={140}
                          height={140}
                          className="h-1/2 w-auto opacity-20"
                        />
                      </div>
                    )}
                    {!w.is_for_sale && (
                      <div className="absolute right-3 top-3 bg-gce-structure/90 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-bone">
                        {isEs ? "Con dueño" : "Owned"}
                      </div>
                    )}
                  </div>
                  <div className="space-y-2 p-5">
                    <div className="flex items-center gap-3">
                      <span className="eyebrow text-gce-accent">{num}</span>
                      {w.year && (
                        <span className="display text-sm text-bone/65">{w.year}</span>
                      )}
                    </div>
                    <div className="display text-xl text-bone group-hover:text-gce-accent">
                      {title}
                    </div>
                    {w.technique && (
                      <div className="text-[10px] uppercase tracking-[0.18em] text-bone/55">
                        {w.technique}
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* CTA: encargos nuevos, no compra de estas piezas */}
      <section className="border-t-2 border-gce-concrete/15 bg-gce-structure-soft py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="eyebrow text-gce-accent">
            {isEs ? "¿Quieres una pieza así?" : "Want a piece like this?"}
          </div>
          <h2 className="display mt-3 text-3xl text-bone sm:text-5xl">
            {isEs ? "Hablemos de tu objeto" : "Let's talk about your object"}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base text-bone/75">
            {isEs
              ? "Estas piezas ya tienen dueño. Si quieres que Gerardo intervenga un objeto tuyo, escríbele al estudio."
              : "These pieces already have an owner. If you want Gerardo to intervene one of your objects, write to the studio."}
          </p>
          <Link
            href={`/${slug}/contacto`}
            className="gce-badge mt-8 inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas"
          >
            {isEs ? "Iniciar conversación" : "Start conversation"}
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
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) return { title: "—" };
  // Sin colección publicada no se revela el título (la página muestra "no encontrado").
  const artist = await getArtistBySlug(slug);
  const collection = artist
    ? await getCollectionBySlug(artist.id, PRIVATE_COLLECTION_SLUG)
    : null;
  if (!collection) return { title: "—" };
  return {
    title:
      locale === "en"
        ? "Private Design Objects Collection"
        : "Colección de Objetos de Diseño Privados",
  };
}
