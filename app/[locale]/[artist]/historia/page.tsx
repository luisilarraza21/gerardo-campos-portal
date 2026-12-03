import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { routing } from "@/lib/i18n/routing";
import {
  getArtistBySlug,
  getArtistExhibitions,
} from "@/lib/public/artist-data";

/**
 * /historia (antes /sobre) — bio + trayectoria del artista + EXHIBICIONES.
 * Las colaboraciones de marca y prensa viven en /trabajos.
 */
export default async function HistoryPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const t = await getTranslations("about");
  // Trayectoria del año más antiguo al más reciente (pedido del 03/12/2026).
  // Las fechas son "AAAA-MM-DD": se ordenan como texto; sin fecha, al final.
  const exhibitions = (await getArtistExhibitions(artist.id))
    .filter((e) => e.type === "exhibition")
    .sort((a, b) =>
      (a.start_date ?? "9999").localeCompare(b.start_date ?? "9999"),
    );

  const bio = locale === "en" ? artist.bio_en : artist.bio_es;
  const isEn = locale === "en";

  const eyebrow = isEn
    ? "05 · BIOGRAPHY & TRAJECTORY"
    : "05 · BIOGRAFÍA Y TRAYECTORIA";
  const headline = isEn ? "STUDIO / ARTIST STORY" : "HISTORIA DEL ESTUDIO / ARTISTA";
  const quote = isEn ? "CREATING FOR THE FUTURE" : "CREANDO PARA EL FUTURO";
  const ctaLabel = isEn ? "VIEW RECENT WORK →" : "VER OBRA RECIENTE →";

  const portrait = artist.signature_image_url ?? null;

  // First letter for drop-cap
  const bioText = bio ?? "";
  const firstChar = bioText.charAt(0);
  const restBio = bioText.slice(1);

  return (
    <main className="bg-gce-structure text-gce-canvas">
      {/* HERO RETRATO */}
      <section className="relative overflow-hidden bg-gce-structure">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:py-24 lg:grid-cols-[6fr_4fr] lg:items-center lg:gap-16 lg:px-8">
          <div className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge-filled">
              {portrait ? (
                <Image
                  src={portrait}
                  alt={artist.name}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover"
                />
              ) : (
                <Image
                  src="/brand/gerardo-campos/instagram/profile.webp"
                  alt={artist.name}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  className="object-cover"
                />
              )}
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <div className="eyebrow text-gce-accent">{eyebrow}</div>
            <h1 className="display text-5xl text-bone text-balance sm:text-7xl lg:text-8xl">
              {headline}
            </h1>
            <p className="text-lg leading-relaxed text-bone/75">
              {t("title")} — {artist.name}
              {artist.tagline_es && !isEn ? ` · ${artist.tagline_es}` : ""}
              {artist.tagline_en && isEn ? ` · ${artist.tagline_en}` : ""}
            </p>
            <blockquote className="border-l-2 border-gce-accent pl-5">
              <p className="display text-2xl uppercase text-bone sm:text-3xl">
                {quote}
              </p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* MANIFIESTO BIOGRÁFICO */}
      <section className="relative overflow-hidden bg-gce-structure py-20 sm:py-28">
        <div
          aria-hidden
          className="pointer-events-none absolute left-[8%] top-[12%] hidden h-48 w-48 opacity-20 sm:block"
          style={{ transform: "rotate(8deg)" }}
        >
          <Image
            src="/brand/gerardo-campos/stickers/STICKER-01.png"
            alt=""
            fill
            sizes="200px"
            className="object-contain"
          />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 lg:px-8">
          <div className="eyebrow mb-6 text-gce-accent">{t("biography")}</div>
          {bio ? (
            <div className="text-lg leading-relaxed text-bone/85">
              <p className="whitespace-pre-line">
                <span
                  className="display float-left mr-3 mt-1 text-7xl leading-none text-gce-accent"
                  aria-hidden
                >
                  {firstChar}
                </span>
                {restBio}
              </p>
            </div>
          ) : (
            <p className="text-bone/65">{t("empty")}</p>
          )}

          <div className="mt-16 flex justify-center">
            <div className="relative h-24 w-64 sm:h-32 sm:w-80">
              <Image
                src="/brand/gerardo-campos/signature-white.png"
                alt={artist.name}
                fill
                sizes="320px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* HOJA MEMBRETADA ESTUDIO */}
      <section className="bg-gce-structure-soft py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[3fr_2fr] lg:items-center">
            <div className="relative aspect-[4/5] w-full border-2 border-gce-concrete/15 bg-gce-structure gce-badge">
              <Image
                src="/brand/gerardo-campos/artist-studio.jpg"
                alt={`${artist.name} en el estudio`}
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                className="object-cover"
              />
              <div className="absolute -bottom-10 -right-10 hidden aspect-[5/3] w-64 border-2 border-gce-concrete/15 bg-gce-canvas shadow-lg sm:flex sm:items-center sm:justify-center sm:p-4">
                <Image
                  src="/brand/gerardo-campos/stickers/STICKER-00.png"
                  alt="Gerardo Campos Estudio"
                  fill
                  sizes="256px"
                  className="object-contain p-4"
                />
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="eyebrow text-gce-accent">ESTUDIO</div>
              <p className="display text-4xl uppercase text-bone sm:text-5xl">
                CARACAS · MIAMI · ARGENTINA
              </p>
              <p className="text-base leading-relaxed text-bone/75">
                @gerardoecampos · +58 (424) 137 77 76
              </p>
              <p className="text-sm text-bone/55">
                Gerardocampos.estudio@gmail.com
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LÍNEA DE EXHIBICIONES */}
      {exhibitions.length > 0 && (
        <section className="bg-gce-structure py-20 sm:py-28">
          <div className="mx-auto max-w-5xl px-4 lg:px-8">
            <div className="eyebrow mb-4 text-gce-accent">
              {t("exhibitions")}
            </div>
            <h2 className="display mb-12 text-4xl text-bone sm:text-5xl">
              {isEn ? "TIMELINE" : "TRAYECTORIA"}
            </h2>

            <ol className="relative border-l-2 border-gce-accent pl-8">
              {exhibitions.map((item) => (
                <li
                  key={item.id}
                  className="relative mb-10 border-b border-gce-concrete/15 pb-8 last:border-b-0"
                >
                  <span
                    aria-hidden
                    className="absolute -left-[42px] top-1 h-3 w-3 rounded-full bg-gce-accent ring-4 ring-gce-structure"
                  />
                  <div className="display text-4xl text-gce-accent sm:text-5xl">
                    {item.start_date
                      ? new Date(item.start_date).getFullYear()
                      : "—"}
                  </div>
                  <div className="mt-3 display text-2xl uppercase text-bone">
                    {item.external_url ? (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-gce-accent"
                      >
                        {item.title}
                      </a>
                    ) : (
                      item.title
                    )}
                  </div>
                  <div className="mt-1 text-sm text-bone/75">
                    {[item.venue, item.city, item.country]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-gce-accent">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-12 sm:flex-row lg:px-8">
          <p className="display text-2xl uppercase text-gce-structure sm:text-3xl">
            {isEn ? "CONTINUE EXPLORING" : "SIGUE EXPLORANDO"}
          </p>
          <Link
            href={`/${slug}/colecciones/boveda`}
            className="inline-flex h-12 items-center justify-center bg-gce-structure px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-canvas transition hover:bg-gce-canvas hover:text-gce-structure gce-badge"
          >
            {ctaLabel}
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
  const t = await getTranslations({ locale, namespace: "about" });
  return { title: t("title") };
}
