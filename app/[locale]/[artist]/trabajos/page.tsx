/**
 * /trabajos — colaboraciones de marca, prensa y trabajos destacados.
 * Filtra exhibitions con type IN ('press', 'collaboration') OR is_featured.
 */
import { notFound } from "next/navigation";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import { AWARDS } from "@/lib/public/awards";
import { resolveCollabLogo } from "@/lib/public/collab-logos";
import {
  CollabTimeline,
  type CollabItem,
} from "@/components/public/collab-timeline";
import {
  getArtistBySlug,
  getArtistExhibitions,
} from "@/lib/public/artist-data";

type ItemType = "collaboration" | "press" | "exhibition";

export default async function WorksMilestonesPage({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  const t = await getTranslations("works_section");
  const tAbout = await getTranslations("about");

  const exhibitions = await getArtistExhibitions(artist.id);
  // Colaboraciones en orden cronológico (de la más antigua a la más reciente).
  const collaborations = exhibitions
    .filter((e) => e.type === "collaboration")
    .sort((a, b) =>
      (a.start_date ?? "9999").localeCompare(b.start_date ?? "9999"),
    );
  const press = exhibitions.filter((e) => e.type === "press");
  const featured = exhibitions.filter(
    (e) => e.is_featured && e.type === "exhibition",
  );

  const isEmpty =
    collaborations.length === 0 &&
    press.length === 0 &&
    featured.length === 0;

  const isEs = locale === "es";
  const eyebrow = isEs ? "02 · COLABORACIONES Y PRENSA" : "02 · COLLABORATIONS & PRESS";
  const headline = isEs ? "COLABORACIONES" : "COLLABORATIONS";

  const timelineItems: CollabItem[] = collaborations.map((e) => ({
    id: e.id,
    title: e.title,
    partner: e.partner,
    year: e.start_date ? Number(e.start_date.slice(0, 4)) : null,
    place: [e.venue, e.city, e.country].filter(Boolean).join(" · "),
    description: isEs
      ? e.description_es
      : (e.description_en ?? e.description_es),
    logo: resolveCollabLogo(e.image_url),
    externalUrl: e.external_url,
  }));
  const firstYear = timelineItems.find((i) => i.year !== null)?.year;
  const lastYear = [...timelineItems].reverse().find((i) => i.year !== null)?.year;

  const chipCollab = isEs ? "COLABORACIÓN" : "COLLABORATION";
  const chipPress = "PRESS";
  const chipExhibition = isEs ? "EXHIBICIÓN" : "EXHIBITION";

  return (
    <main className="bg-gce-structure">
      {/* Hero editorial */}
      <section className="relative overflow-hidden border-b-2 border-gce-concrete/15 bg-gce-structure">
        {/* Patrón Linea GCE de fondo + sticker NO FAKE ART compacto y nítido */}
        <Image
          src="/brand/gerardo-campos/instagram/HD-03.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-[0.12]"
        />
        <div className="absolute inset-0 bg-gce-structure/85" />
        <div
          aria-hidden
          className="pointer-events-none absolute right-4 top-1/2 z-0 hidden -translate-y-1/2 opacity-70 md:block lg:right-12"
          style={{ transform: "translateY(-50%) rotate(4deg)" }}
        >
          <Image
            src="/brand/gerardo-campos/stickers/STICKER-05.png"
            alt=""
            width={1773}
            height={888}
            priority
            className="h-auto w-44 lg:w-56"
          />
        </div>
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="eyebrow text-gce-accent">{eyebrow}</div>
          <h1 className="mt-4 display text-5xl text-bone sm:text-7xl text-balance">
            {headline}
          </h1>
          <p className="mt-6 max-w-2xl text-bone/75">
            {t("subtitle")}
          </p>
        </div>
      </section>

      {/* Filtro chips */}
      <section className="border-b-2 border-gce-concrete/15 bg-gce-structure-soft">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-3 px-4 py-6">
          <span className="inline-flex items-center border-2 border-gce-accent bg-gce-accent/10 px-4 py-2 display text-xs uppercase tracking-[0.18em] text-gce-accent">
            {chipCollab}
          </span>
          <span className="inline-flex items-center border-2 border-gce-concrete/40 px-4 py-2 display text-xs uppercase tracking-[0.18em] text-bone/75">
            {chipPress}
          </span>
          <span className="inline-flex items-center border-2 border-[#7F0D63] px-4 py-2 display text-xs uppercase tracking-[0.18em] text-bone/85">
            {chipExhibition}
          </span>
        </div>
      </section>

      {/* Grid trabajos */}
      <section className="relative overflow-hidden bg-gce-structure">
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:py-20">
          {isEmpty ? (
            <EmptyState label={tAbout("empty")} />
          ) : (
            <div className="space-y-16">
              {featured.length > 0 && (
                <Group
                  title={t("featured")}
                  items={featured}
                  partnerLabel={t("partner")}
                  variant="exhibition"
                  chipLabel={chipExhibition}
                  isEs={isEs}
                />
              )}
              {timelineItems.length > 0 && (
                <div>
                  <div className="mb-6 flex items-baseline justify-between gap-4 border-b-2 border-gce-concrete/15 pb-3">
                    <h2 className="display text-2xl uppercase text-bone sm:text-3xl">
                      {tAbout("collaborations")}
                      {firstYear && lastYear && firstYear !== lastYear && (
                        <span className="ml-3 text-gce-accent">
                          {firstYear}–{lastYear}
                        </span>
                      )}
                    </h2>
                    <span className="eyebrow text-gce-accent">
                      {String(timelineItems.length).padStart(2, "0")}
                    </span>
                  </div>
                  <CollabTimeline
                    items={timelineItems}
                    labels={{
                      region: isEs
                        ? "Colaboraciones en orden cronológico"
                        : "Collaborations in chronological order",
                      hint: isEs
                        ? "Desliza para recorrer los años"
                        : "Swipe to travel through the years",
                      previous: isEs ? "Colaboración anterior" : "Previous collaboration",
                      next: isEs ? "Colaboración siguiente" : "Next collaboration",
                      years: isEs ? "Ir a un año" : "Jump to a year",
                      viewProject: isEs ? "Ver proyecto" : "View project",
                      noDate: isEs ? "Sin fecha" : "Undated",
                    }}
                  />
                </div>
              )}
              {press.length > 0 && (
                <Group
                  title={tAbout("press")}
                  items={press}
                  partnerLabel={t("partner")}
                  variant="press"
                  chipLabel={chipPress}
                  isEs={isEs}
                />
              )}
            </div>
          )}

          {AWARDS.length > 0 && (
            <div className="mt-16">
              <div className="mb-6 flex items-baseline justify-between gap-4 border-b-2 border-gce-concrete/15 pb-3">
                <h2 className="display text-2xl uppercase text-bone sm:text-3xl">
                  {isEs ? "Premios y reconocimientos" : "Awards & recognition"}
                </h2>
                <span className="eyebrow text-gce-accent">
                  {String(AWARDS.length).padStart(2, "0")}
                </span>
              </div>
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {AWARDS.map((a) => (
                  <li
                    key={`${a.year}-${a.title}`}
                    className="relative border-2 border-gce-concrete/15 bg-gce-structure-soft p-5 gce-badge"
                  >
                    <div className="display text-xs uppercase tracking-[0.18em] text-gce-accent">
                      {a.year}
                    </div>
                    <div className="mt-2 display text-lg uppercase text-bone">
                      {a.title}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-bone/80">
                      {isEs ? a.es : a.en}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

type Item = Awaited<ReturnType<typeof getArtistExhibitions>>[number];

function Group({
  title,
  items,
  partnerLabel,
  variant,
  chipLabel,
  isEs,
}: {
  title: string;
  isEs: boolean;
  items: Item[];
  partnerLabel: string;
  variant: ItemType;
  chipLabel: string;
}) {
  return (
    <div>
      <div className="mb-6 flex items-baseline justify-between gap-4 border-b-2 border-gce-concrete/15 pb-3">
        <h2 className="display text-2xl uppercase text-bone sm:text-3xl">
          {title}
        </h2>
        <span className="eyebrow text-gce-accent">
          {String(items.length).padStart(2, "0")}
        </span>
      </div>

      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <li
            key={item.id}
            className={`group relative overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure-soft gce-badge ${
              idx % 5 === 0 ? "sm:col-span-2" : ""
            }`}
          >
            {/* Corner badge */}
            <div className="absolute right-0 top-0 z-10">
              {variant === "collaboration" && (
                <span className="inline-flex items-center bg-gce-accent px-3 py-1 display text-[10px] uppercase tracking-[0.18em] text-gce-structure">
                  {chipLabel}
                </span>
              )}
              {variant === "press" && (
                <span className="inline-flex items-center border-l-2 border-b-2 border-gce-concrete/40 bg-gce-structure-soft px-3 py-1 display text-[10px] uppercase tracking-[0.18em] text-bone/85">
                  {chipLabel}
                </span>
              )}
              {variant === "exhibition" && (
                <span className="inline-flex items-center border-l-2 border-b-2 border-[#7F0D63] bg-gce-structure-soft px-3 py-1 display text-[10px] uppercase tracking-[0.18em] text-bone/85">
                  {chipLabel}
                </span>
              )}
            </div>

            {item.image_url && (
              <div className="relative aspect-[16/10] bg-white">
                <Image
                  src={item.image_url}
                  alt={item.title}
                  fill
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                  className="object-contain p-6"
                />
              </div>
            )}

            <div className="space-y-2 p-5">
              {item.partner && (
                <div className="display text-xs uppercase tracking-[0.18em] text-gce-accent">
                  {item.partner}
                </div>
              )}
              <div className="display text-lg uppercase text-bone">
                {item.external_url ? (
                  <a
                    href={item.external_url}
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-gce-accent"
                  >
                    {item.title}
                  </a>
                ) : (
                  item.title
                )}
              </div>
              <div className="text-xs text-bone/75">
                {[item.venue, item.city, item.country]
                  .filter(Boolean)
                  .join(" · ")}
                {item.start_date &&
                  ` · ${new Date(item.start_date).getFullYear()}`}
              </div>
              {(isEs ? item.description_es : (item.description_en ?? item.description_es)) && (
                <p className="pt-1 text-sm leading-relaxed text-bone/80">
                  {isEs ? item.description_es : (item.description_en ?? item.description_es)}
                </p>
              )}
              {item.partner && (
                <div className="pt-1 text-[11px] uppercase tracking-[0.18em] text-bone/55">
                  {partnerLabel}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center justify-center gap-6 border-2 border-dashed border-gce-concrete/30 bg-gce-structure-soft px-8 py-20 text-center">
      <Image
        src="/brand/gerardo-campos/logo-isotype-white.png"
        alt=""
        width={120}
        height={120}
        className="h-24 w-24 opacity-80"
      />
      <div className="display text-3xl uppercase text-bone sm:text-4xl">
        PRÓXIMAMENTE
      </div>
      <p className="text-sm text-bone/75">{label}</p>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return { title: "—" };
  const t = await getTranslations({ locale, namespace: "works_section" });
  return { title: t("title") };
}
