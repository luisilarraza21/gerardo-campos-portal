/**
 * /boveda — Obras anteriores en venta directa.
 * Por ahora muestra todas las obras certificadas con price_usd > 0 ordenadas
 * por año ascendente (más viejas primero). Cuando exista un flag `is_vault`
 * en la tabla works se puede filtrar por eso.
 */
import { notFound } from "next/navigation";
import { ArtworkFrame } from "@/components/public/artwork-frame";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { getArtistBySlug, getArtistWorks } from "@/lib/public/artist-data";
import { Link } from "@/lib/i18n/navigation";

export default async function BovedaPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const works = await getArtistWorks(artist.id, { limit: 30 });
  // Bóveda: ordenar por año ascendente (más viejas primero), priorizar las que tienen precio
  const vaultWorks = [...works]
    .filter((w) => w.year !== null)
    .sort((a, b) => (a.year ?? 0) - (b.year ?? 0));

  const isEs = locale === "es";

  return (
    <main className="bg-gce-structure text-bone">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-gce-concrete/15">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <div>
            <div className="eyebrow text-gce-depth">
              {isEs ? "Archivo · Venta directa" : "Archive · Direct sale"}
            </div>
            <h1 className="display mt-3 text-6xl text-bone text-balance sm:text-8xl">
              BÓVEDA
            </h1>
            <p className="mt-5 max-w-prose text-base leading-relaxed text-bone/75 sm:text-lg">
              {isEs
                ? "Una selección de obras anteriores liberadas del archivo del estudio. Piezas únicas, sin reposición, ofrecidas en venta directa antes de pasar al circuito de subasta. Una oportunidad de adquirir trabajo histórico de Gerardo Campos a precio preferente."
                : "A selection of earlier works released from the studio archive. Unique pieces, no reproductions, offered for direct sale before going to auction. A chance to acquire historic work by Gerardo Campos at preferred pricing."}
            </p>
          </div>
          <div className="flex items-end gap-6">
            <div>
              <div className="display text-6xl text-gce-depth sm:text-7xl">
                {String(vaultWorks.length).padStart(2, "0")}
              </div>
              <div className="eyebrow mt-2 text-bone/65">
                {isEs ? "Piezas disponibles" : "Available pieces"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AVISO */}
      <section className="border-b border-gce-concrete/15 bg-gce-structure-soft py-6">
        <div className="mx-auto max-w-6xl px-4">
          <p className="text-xs uppercase tracking-[0.22em] text-bone/65">
            <span className="text-gce-depth">●</span>{" "}
            {isEs
              ? "Venta privada por contacto directo · Precio sujeto a confirmación · Envío internacional disponible"
              : "Private sale via direct contact · Price subject to confirmation · International shipping available"}
          </p>
        </div>
      </section>

      {/* GRID */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        {vaultWorks.length === 0 ? (
          <div className="border-2 border-dashed border-gce-concrete/25 p-12 text-center sm:p-20">
            <Image
              src="/brand/gerardo-campos/logo-isotype-white.png"
              alt=""
              width={120}
              height={120}
              className="mx-auto opacity-30"
            />
            <h2 className="display mt-6 text-3xl text-bone">
              {isEs ? "BÓVEDA EN PROCESO" : "VAULT BEING CURATED"}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-bone/75">
              {isEs
                ? "Estamos preparando la liberación de obras anteriores. Suscríbete al newsletter para enterarte primero."
                : "We're preparing the release of earlier works. Subscribe to the newsletter to be first."}
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            {vaultWorks.map((w, idx) => {
              const title =
                locale === "en" ? w.title_en ?? w.title_es : w.title_es;
              const num = String(idx + 1).padStart(2, "0");
              return (
                <Link
                  key={w.id}
                  href={`/${slug}/obra/${w.slug}`}
                  className="group mb-6 block break-inside-avoid overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure transition hover:-translate-y-0.5 hover:border-gce-depth gce-badge"
                >
                  <div
                    className={`relative bg-gce-structure-soft ${w.primary_image_url ? "" : "aspect-square"}`}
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
                    {/* Tag bóveda esquina */}
                    <div className="absolute right-3 top-3 bg-gce-depth px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-bone">
                      {isEs ? "Bóveda" : "Vault"}
                    </div>
                  </div>
                  <div className="space-y-2 p-5">
                    <div className="flex items-center gap-3">
                      <span className="eyebrow text-gce-depth">{num}</span>
                      <span className="display text-sm text-bone/65">{w.year}</span>
                    </div>
                    <div className="display text-xl text-bone group-hover:text-gce-depth">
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

      {/* CTA */}
      <section className="border-t border-gce-concrete/15 bg-gce-structure-soft py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <div className="eyebrow text-gce-depth">
            {isEs ? "Interesado" : "Interested"}
          </div>
          <h2 className="display mt-3 text-3xl text-bone sm:text-5xl">
            {isEs ? "¿Una de estas te llama?" : "One of these calls you?"}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-base text-bone/75">
            {isEs
              ? "Contacta directamente al estudio. Sin intermediarios."
              : "Contact the studio directly. No intermediaries."}
          </p>
          <Link
            href={`/${slug}/contacto`}
            className="mt-8 inline-flex h-12 items-center justify-center bg-gce-depth px-7 text-sm font-bold uppercase tracking-[0.18em] text-bone transition hover:bg-bone hover:text-gce-depth gce-badge"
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
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return { title: "—" };
  return {
    title: locale === "en" ? "Vault · Direct sale" : "Bóveda · Venta directa",
  };
}
