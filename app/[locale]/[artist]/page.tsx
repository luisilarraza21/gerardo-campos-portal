/**
 * Home de Gerardo Campos Estudio — Estudio / Manifiesto.
 *
 * Sistema visual: BRAND.md (REF: GCE-ID-001).
 * Composición creativa usando el kit del manual:
 * - 00 Hero video manifiesto + sticker NO FAKE ART
 * - Marquee manifiesto bg-gce-accent + stickers magenta
 * - 01 Series / Colecciones
 * - 02 Obra reciente con watermark isotype
 * - 03 Experiencias reservables (dots: teal + magenta max 1 + concrete)
 * - 04 Diario Instagram con profile
 * - CTA cierre con tarjeta-01 en perspectiva
 *
 * Slogan oficial: "CREANDO PARA EL FUTURO" / "NO FAKE ART".
 */
import { firstWorkImageBySeries, seriesCover } from "@/lib/public/series-cover";
import { notFound } from "next/navigation";
import { ArtworkFrame } from "@/components/public/artwork-frame";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/lib/i18n/routing";
import {
  getArtistBySlug,
  getArtistCollections,
  getArtistWorks,
} from "@/lib/public/artist-data";
import { getArtistExperiences } from "@/lib/public/experiences-data";
import { Link } from "@/lib/i18n/navigation";
import { LineThread } from "@/components/public/line-thread";
import { getInstagramPosts } from "@/lib/public/instagram";

const HD_TILES = [
  "/brand/gerardo-campos/instagram/HD-01.jpg",
  "/brand/gerardo-campos/instagram/HD-02.jpg",
  "/brand/gerardo-campos/instagram/HD-03.jpg",
  "/brand/gerardo-campos/instagram/HD-04.jpg",
  "/brand/gerardo-campos/instagram/HD-05.jpg",
  "/brand/gerardo-campos/instagram/HD-06.jpg",
];

// Colecciones destacadas en el home — curadas a mano, independientes del
// display_order que usa /colecciones (que ahora arranca con Bóveda).
const FEATURED_HOME_SLUGS = [
  "a-gran-escala",
  "penguin-endless-love",
  "caracas-love-art",
];

const HERO_WORK_SLUG = "obra-14";

// Paleta oficial: SOLO teal + magenta (máx 1) + concreto. Sin ocre/violeta/salvia.
const EXPERIENCE_DOTS = [
  "bg-gce-accent",
  "bg-gce-concrete",
  "bg-gce-depth", // magenta — máx 1 uso
  "bg-gce-accent",
];

export default async function ArtistHome({
  params,
}: {
  params: Promise<{ locale: string; artist: string }>;
}) {
  const { locale, artist: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();
  const t = await getTranslations("home");

  const [collections, works, experiences, instagramPosts] = await Promise.all([
    getArtistCollections(artist.id),
    getArtistWorks(artist.id),
    getArtistExperiences(artist.id),
    // Diario: solo Gerardo tiene Instagram conectado. [] = imágenes fijas.
    slug === "gerardo-campos" ? getInstagramPosts(artist.id, 6) : Promise.resolve([]),
  ]);

  // Obra de portada (mientras llega el video del taller).
  const heroWork = works.find((w) => w.slug === HERO_WORK_SLUG) ?? works[0];
  const isGerardo = slug === "gerardo-campos";
  const isEs = locale === "es";
  const workCover = firstWorkImageBySeries(works);

  const headlineHero = isEs ? "CREANDO PARA EL FUTURO" : "CREATING FOR THE FUTURE";

  return (
    <main className="bg-gce-structure">
      {/* ============================================================ */}
      {/* 00 · PORTADA — la obra primero + cuatro puertas               */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden bg-gce-structure">
        <div className="relative mx-auto grid max-w-[96rem] gap-6 px-4 py-6 lg:min-h-[78svh] lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12 lg:py-10">
          {/* En el celular la obra va arriba: se ve en la primera pantalla */}
          {heroWork?.primary_image_url && (
            <Link
              href={`/${slug}/obra/${heroWork.slug}`}
              className="block w-full [--frame-h:48svh] lg:order-2 lg:[--frame-h:72svh]"
            >
              {/* El marco se ajusta a la proporción de la obra y entra
                  completo en la altura disponible. */}
              <ArtworkFrame
                src={heroWork.primary_image_url}
                alt={(isEs ? heroWork.title_es : heroWork.title_en) ?? heroWork.title_es}
                priority
                sizes="(min-width: 1024px) 52vw, 100vw"
                maxHeight="var(--frame-h)"
                className="gce-badge"
              />
            </Link>
          )}
          <div className="space-y-5">
            <h1 className="display text-5xl text-bone text-balance leading-[0.9] sm:text-7xl lg:text-8xl">
              {headlineHero}
            </h1>
            {isGerardo && (
              <Image
                src="/brand/gerardo-campos/signature-white.png"
                alt="Firma Gerardo Campos"
                width={1715}
                height={651}
                className="hidden h-20 w-auto opacity-90 sm:block"
              />
            )}
            <Link
              href={`/${slug}/colecciones`}
              className="inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
            >
              {isEs ? "Ver la obra" : "View the work"}
            </Link>
          </div>
        </div>

        {/* Cuatro puertas según lo que viene a buscar el visitante */}
        <nav className="border-t-2 border-gce-accent bg-gce-canvas">
          <ul className="mx-auto grid max-w-6xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["tienda", isEs ? "Coleccionar" : "Collect"],
              ["trabajos", isEs ? "Para marcas" : "For brands"],
              ["eventos", isEs ? "Vivir una experiencia" : "Live an experience"],
              ...(isGerardo ? [["penguin", "Penguin Endless Love"]] : []),
            ].map(([path, label]) => (
              <li key={path} className="border-b border-gce-accent/40 lg:border-b-0">
                <Link
                  href={`/${slug}/${path}`}
                  className="flex items-center justify-between gap-3 px-4 py-5 text-sm font-bold uppercase tracking-[0.14em] text-gce-structure transition hover:bg-gce-accent"
                >
                  {label} <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <LineThread />

      {/* ============================================================ */}
      {/* MANIFIESTO NO FAKE ART — Marquee + stickers magenta           */}
      {/* ============================================================ */}
      <section className="relative bg-gce-accent">
        {/* Marquee horizontal */}
        <div className="overflow-hidden border-y-2 border-gce-structure/20 py-5">
          <div className="flex animate-[scroll_30s_linear_infinite] gap-12 whitespace-nowrap">
            {Array(8)
              .fill(0)
              .map((_, i) => (
                <span
                  key={i}
                  className="display text-3xl text-gce-structure sm:text-5xl"
                >
                  {headlineHero}
                  <span className="mx-6 text-gce-structure/50">✦</span>
                </span>
              ))}
          </div>
        </div>

        {/* Bloque dos columnas */}
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          {/* STICKER-03 magenta grande rotado -6° */}
          <div className="relative flex items-center justify-center">
            {isGerardo && (
              <>
                <Image
                  src="/brand/gerardo-campos/stickers/STICKER-02.png"
                  alt=""
                  width={1773}
                  height={888}
                  className="w-[420px] h-auto -rotate-[6deg] drop-shadow-xl"
                />
                <Image
                  src="/brand/gerardo-campos/stickers/STICKER-05.png"
                  alt=""
                  width={1773}
                  height={888}
                  className="pointer-events-none absolute -bottom-4 -right-2 w-[140px] h-auto rotate-[12deg] opacity-90 sm:w-32"
                />
              </>
            )}
          </div>

          <div className="space-y-5">
            <p className="display text-3xl text-gce-structure sm:text-4xl">
              {isEs
                ? "Un puente entre imaginación y materia."
                : "A bridge between imagination and matter."}
            </p>
            <p className="text-base leading-relaxed text-gce-structure/85 sm:text-lg">
              {isEs
                ? "Concebimos el arte como un puente directo y tangible entre la imaginación y la realidad física. Rechazamos al espectador pasivo: el coleccionista es un participante activo en piezas diseñadas para generar una conexión emocional inmediata y duradera. Somos visión e inversión a futuro."
                : "We conceive art as a direct, tangible bridge between imagination and physical reality. We reject the passive spectator: the collector is an active participant in pieces designed to generate immediate and lasting emotional connection. We are vision and future investment."}
            </p>
            <p className="text-xs uppercase tracking-[0.3em] text-gce-structure/70">
              @gerardoecampos · Caracas / Miami / Argentina
            </p>
          </div>
        </div>
      </section>

      <LineThread />

      {/* ============================================================ */}
      {/* 01 · SERIES — Colecciones destacadas                          */}
      {/* ============================================================ */}
      {(() => {
        const featuredCollections = FEATURED_HOME_SLUGS.map((s) =>
          collections.find((c) => c.slug === s),
        ).filter((c): c is NonNullable<typeof c> => Boolean(c));
        return featuredCollections.length > 0 && (
        <section className="relative overflow-hidden bg-gce-structure-soft py-20 sm:py-28">
          <div className="relative mx-auto max-w-6xl px-4">
            <div className="mb-10 flex items-end justify-between gap-4">
              <div>
                <div className="eyebrow text-gce-accent">01 · SERIES</div>
                <h2 className="display mt-2 text-5xl text-bone sm:text-6xl">
                  {t("featuredCollections")}
                </h2>
              </div>
              <Link
                href={`/${slug}/colecciones`}
                className="inline-flex border-2 border-gce-canvas/30 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-gce-canvas transition hover:border-gce-accent hover:text-gce-accent sm:inline-flex"
              >
                {t("viewAll")} →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredCollections.map((c) => {
                const name = locale === "en" ? c.name_en : c.name_es;
                const cover = seriesCover(c.cover_image_url, workCover.get(c.id));
                return (
                  <Link
                    key={c.id}
                    href={`/${slug}/colecciones/${c.slug}`}
                    className="group block overflow-hidden border-2 border-gce-concrete/15 bg-gce-structure transition hover:-translate-y-0.5 hover:border-gce-accent hover:shadow-2xl hover:shadow-gce-accent/10 gce-badge"
                  >
                    <div
                      className="relative aspect-[3/4] p-4"
                      style={{ backgroundColor: "#2A2A2A" }}
                    >
                      {cover.src ? (
                        <Image
                          src={cover.src}
                          alt={name}
                          fill
                          sizes="(min-width: 1024px) 33vw, 50vw"
                          className="object-contain transition duration-500 group-hover:scale-105"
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
                    </div>
                    <div className="border-t-2 border-gce-concrete/15 p-5">
                      <div className="display text-2xl text-bone group-hover:text-gce-accent">
                        {name}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
        );
      })()}

      {/* ============================================================ */}
      {/* 02 · OBRA RECIENTE — 3x2 con watermark isotype                */}
      {/* ============================================================ */}
      {works.length > 0 && (
        <section className="relative overflow-hidden bg-gce-structure py-20 sm:py-28">
          {/* STICKER-00 flotante rotado -12° */}
          {isGerardo && (
            <Image
              src="/brand/gerardo-campos/stickers/STICKER-00.png"
              alt=""
              width={1773}
              height={888}
              className="pointer-events-none absolute right-6 top-12 hidden -rotate-[12deg] opacity-90 sm:block sm:w-40"
            />
          )}

          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-10">
              <div className="eyebrow text-gce-accent">
                {isEs ? "02 · OBRA RECIENTE" : "02 · RECENT WORK"}
              </div>
              <h2 className="display mt-2 text-5xl text-bone sm:text-6xl">
                {t("recentWorks")}
              </h2>
            </div>
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              {works.slice(0, 6).map((w) => {
                const title =
                  locale === "en" ? w.title_en ?? w.title_es : w.title_es;
                return (
                  <Link
                    key={w.id}
                    href={`/${slug}/obra/${w.slug}`}
                    className="group mb-6 block break-inside-avoid"
                  >
                    {/* El marco toma la proporción de la obra (sin recortes
                        ni bandas vacías). Sin imagen, cae a un 3:4. */}
                    <div
                      className={`relative overflow-hidden border-2 border-gce-concrete/15 transition group-hover:border-gce-accent group-hover:shadow-2xl group-hover:shadow-gce-accent/10 gce-badge ${w.primary_image_url ? "" : "aspect-[3/4]"}`}
                      style={{ backgroundColor: "#2A2A2A" }}
                    >
                      {w.primary_image_url ? (
                        <ArtworkFrame
                          src={w.primary_image_url}
                          alt={title}
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          maxHeight="80svh"
                          imageClassName="transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center">
                          <Image
                            src="/brand/gerardo-campos/logo-isotype-white.png"
                            alt=""
                            width={120}
                            height={120}
                            className="h-1/3 w-auto opacity-15"
                          />
                        </div>
                      )}
                      {/* Watermark isotype 20% corner */}
                      <Image
                        src="/brand/gerardo-campos/logo-isotype-white.png"
                        alt=""
                        width={56}
                        height={56}
                        className="pointer-events-none absolute bottom-3 right-3 opacity-20"
                      />
                    </div>
                    <div className="pt-3">
                      <div className="display text-xl text-bone group-hover:text-gce-accent">
                        {title}
                      </div>
                      <div className="text-[10px] uppercase tracking-[0.18em] text-bone/75">
                        {w.year}
                        {w.technique && ` · ${w.technique}`}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 03 · EXPERIENCIAS RESERVABLES                                  */}
      {/* ============================================================ */}
      {experiences.length > 0 && (
        <section className="relative bg-gce-structure-soft py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-10 flex items-end justify-between gap-4">
              <div>
                <div className="eyebrow text-gce-accent">
                  {isEs ? "03 · EXPERIENCIAS" : "03 · EXPERIENCES"}
                </div>
                <h2 className="display mt-2 text-5xl text-bone sm:text-6xl">
                  {isEs ? "Reserva con el artista" : "Book with the artist"}
                </h2>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {experiences.slice(0, 4).map((ex, idx) => {
                const title = isEs ? ex.title_es : ex.title_en ?? ex.title_es;
                const description = isEs
                  ? ex.description_es
                  : ex.description_en ?? ex.description_es;
                const dot = EXPERIENCE_DOTS[idx % EXPERIENCE_DOTS.length];
                return (
                  <Link
                    key={ex.id}
                    href={`/${slug}/eventos/${ex.slug}`}
                    className="group flex items-start gap-5 border-2 border-gce-concrete/15 bg-gce-structure p-5 transition hover:-translate-y-0.5 hover:border-gce-accent hover:shadow-xl gce-badge"
                  >
                    <div className="flex flex-col items-center justify-center border-r border-gce-concrete/15 pr-5">
                      <span className={`h-3 w-3 rounded-full ${dot}`} />
                      <div className="display mt-3 text-2xl text-bone">
                        {ex.duration_minutes}
                      </div>
                      <div className="text-[9px] uppercase tracking-wider text-bone/75">
                        min
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="display text-2xl text-bone group-hover:text-gce-accent">
                        {title}
                      </div>
                      {description && (
                        <p className="mt-1.5 line-clamp-2 text-sm text-bone/75">
                          {description}
                        </p>
                      )}
                      <div className="mt-3 flex items-center gap-3 text-xs uppercase tracking-wider">
                        <span className="text-bone/75">
                          {ex.max_capacity_per_slot}{" "}
                          {ex.max_capacity_per_slot === 1
                            ? isEs ? "cupo" : "spot"
                            : isEs ? "cupos" : "spots"}
                        </span>
                      </div>
                    </div>
                    <span className="self-center text-bone/40 transition group-hover:translate-x-1 group-hover:text-gce-accent">
                      →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================ */}
      {/* 04 · DIARIO — Instagram mosaic 3x2 + profile                  */}
      {/* ============================================================ */}
      {isGerardo && (
        <section className="relative mx-auto max-w-6xl px-4 py-20 sm:py-28">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow text-gce-accent">
                {isEs ? "04 · DIARIO" : "04 · JOURNAL"}
              </div>
              <h2 className="display mt-2 text-5xl text-bone sm:text-6xl">
                {isEs ? "Detrás del lienzo" : "Behind the canvas"}
              </h2>
            </div>
            <a
              href="https://instagram.com/gerardoecampos"
              target="_blank"
              rel="noreferrer"
              className="inline-flex border-2 border-gce-canvas/30 px-5 py-2 text-xs font-bold uppercase tracking-[0.18em] text-gce-canvas transition hover:border-gce-accent hover:text-gce-accent"
            >
              @gerardoecampos →
            </a>
          </div>

          {instagramPosts.length > 0 ? (
            // Publicaciones reales, de la más reciente a la más antigua.
            // Se refrescan solas cada hora (lib/public/instagram.ts).
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {instagramPosts.map((post) => {
                const date = new Intl.DateTimeFormat(isEs ? "es-VE" : "en-US", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  timeZone: "America/Caracas",
                }).format(new Date(post.timestamp));
                const caption = post.caption.replace(/\s+/g, " ").trim();
                const excerpt =
                  caption.length > 110 ? `${caption.slice(0, 110).trimEnd()}…` : caption;
                const kindLabel =
                  post.kind === "video"
                    ? isEs ? "Video" : "Video"
                    : post.kind === "carousel"
                      ? isEs ? "Carrusel" : "Carousel"
                      : null;
                return (
                  <li key={post.id}>
                    <a
                      href={post.permalink}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${isEs ? "Ver en Instagram" : "View on Instagram"}: ${date}${excerpt ? ` — ${excerpt}` : ""}`}
                      className="group relative block aspect-square overflow-hidden border-2 border-gce-concrete/15 transition hover:-translate-y-0.5 hover:border-gce-accent focus-visible:border-gce-accent gce-badge"
                    >
                      <Image
                        src={post.imageUrl}
                        alt=""
                        fill
                        sizes="(min-width: 640px) 33vw, 50vw"
                        className="object-cover transition duration-500 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                      {kindLabel && (
                        <span className="absolute right-2 top-2 bg-gce-structure/85 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-gce-canvas">
                          {kindLabel}
                        </span>
                      )}
                      {/* Fecha siempre visible; el texto aparece al pasar o enfocar. */}
                      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-gce-structure/85 p-3 text-left">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gce-accent">
                          {date}
                        </span>
                        {excerpt && (
                          <span className="hidden text-xs leading-snug text-bone/85 group-hover:block group-focus-visible:block">
                            {excerpt}
                          </span>
                        )}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {HD_TILES.map((src, i) => {
                return (
                  <a
                    key={src + i}
                    href="https://instagram.com/gerardoecampos"
                    target="_blank"
                    rel="noreferrer"
                    className="group relative aspect-square overflow-hidden border-2 border-gce-concrete/15 transition hover:-translate-y-0.5 hover:border-gce-accent gce-badge"
                  >
                    <Image
                      src={src}
                      alt={`Diario ${i + 1}`}
                      fill
                      sizes="(min-width: 640px) 33vw, 50vw"
                      className="object-cover transition duration-500 group-hover:scale-110"
                    />
                  </a>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ============================================================ */}
      {/* CTA FINAL — Pattern HD-05 + tarjeta-01 perspectiva            */}
      {/* ============================================================ */}
      <section className="relative overflow-hidden bg-gce-structure">
        {/* Pattern HD-05 + overlay */}
        {isGerardo && (
          <>
            <Image
              src="/brand/gerardo-campos/instagram/HD-05.webp"
              alt=""
              fill
              sizes="100vw"
              className="pointer-events-none object-cover"
            />
            <div className="absolute inset-0 bg-gce-structure/85" />
          </>
        )}

        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:py-32 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <div className="eyebrow text-gce-accent">
              {isEs ? "VOL. 01 · GCE" : "VOL. 01 · GCE"}
            </div>
            <h2 className="display mt-4 text-5xl text-bone text-balance leading-[0.9] sm:text-7xl">
              {isEs ? "CERTIFICA TU OBRA" : "CERTIFY YOUR WORK"}
            </h2>
            <p className="mt-5 max-w-prose text-base text-bone/75 sm:text-lg">
              {isEs
                ? "Conecta directamente con el atelier. Sin intermediarios. Cada pieza vive con su pasaporte digital."
                : "Connect directly with the atelier. No intermediaries. Each piece lives with its digital passport."}
            </p>

            {isGerardo && (
              <div className="mt-6">
                <Image
                  src="/brand/gerardo-campos/signature-white.png"
                  alt="Firma"
                  width={1715}
                  height={651}
                  className="h-[70px] w-auto opacity-90"
                />
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${slug}/contacto`}
                className="inline-flex h-12 items-center justify-center bg-gce-accent px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-structure transition hover:bg-gce-canvas gce-badge"
              >
                {isEs ? "Certifica tu obra" : "Certify your work"}
              </Link>
              <Link
                href={`/${slug}/eventos`}
                className="inline-flex h-12 items-center justify-center border-2 border-gce-canvas/30 px-7 text-sm font-bold uppercase tracking-[0.18em] text-gce-canvas transition hover:border-gce-accent hover:text-gce-accent"
              >
                {isEs ? "Reservar visita" : "Book visit"}
              </Link>
            </div>

            <p className="mt-6 text-xs uppercase tracking-[0.2em] text-bone/75">
              +58 (424) 137 77 76 · Gerardocampos.estudio@gmail.com
            </p>
          </div>

          {/* Tarjeta-01 con perspective tilt 3D */}
          {isGerardo && (
            <div
              className="relative hidden lg:block"
              style={{ perspective: "1200px" }}
            >
              <div
                className="relative"
                style={{
                  transform: "rotateY(-14deg) rotateX(6deg) rotate(-3deg)",
                  transformStyle: "preserve-3d",
                }}
              >
                <div className="absolute -inset-3 rotate-2 bg-gce-accent/15 blur-2xl" />
                <Image
                  src="/brand/gerardo-campos/papeleria/tarjeta-01.jpg"
                  alt="Tarjeta Gerardo Campos Estudio"
                  width={620}
                  height={380}
                  className="relative border-2 border-gce-accent/40 shadow-2xl gce-badge"
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
